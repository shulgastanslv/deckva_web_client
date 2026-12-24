import { applyBrandKitUpstream } from "@/lib/ai/brand";
import type { AgentFile } from "@/lib/ai/files";
import { formatUsesSlideFrames, type AgentFormat } from "@/lib/ai/formats";
import { generateCarouselUpstream } from "@/lib/ai/generate";
import { asRecord } from "@/lib/ai/json";
import { readFabricExport } from "@/lib/ai/read-fabric-doc";
import { readSlideImagesAsDataUrls } from "@/lib/ai/read-slide-images";
import type { GenerateCarouselResult } from "@/lib/ai/types";
import { buildGenerationDocument, buildTextPostDocument } from "@/lib/infinity/build-generation-document";
import { infinityDocumentFromFabricExport } from "@/lib/infinity/from-slides";
import { stampGenerationId } from "@/lib/infinity/merge-generated-frames";
import type {
  GenerationHistoryItem,
  InfinityDocument,
} from "@/lib/infinity/types";
import { loadBrandKitPayload } from "@/lib/studio/resolve-brand";

/** Call deckva_ai, optionally apply a brand kit, and lay out an infinity document. */
export async function buildDocumentFromGeneration(input: {
  topic: string;
  language: string;
  slidesCount: number;
  styleName: string | null;
  brand: string | null;
  brandKitId?: string | null;
  userId: string;
  assets?: string[];
  references?: string[];
  questions?: string[];
  format?: AgentFormat;
  files?: AgentFile[];
}): Promise<{
  document: InfinityDocument;
  title: string;
  historyItem: GenerationHistoryItem;
  slidesContent: GenerateCarouselResult["slidesContent"];
}> {
  let result: GenerateCarouselResult = await generateCarouselUpstream({
    topic: input.topic,
    language: input.language,
    slidesCount: input.slidesCount,
    brand: input.brand,
    styleName: input.styleName,
    questions: input.questions,
    assets: input.assets,
    references: input.references,
    format: input.format,
    files: input.files,
  });

  const brandKit = await loadBrandKitPayload(input.userId, input.brandKitId);
  if (brandKit) {
    const applied = await applyBrandKitUpstream(
      result.content as Record<string, unknown>,
      brandKit,
    );
    const contentOut = asRecord(applied.content) ?? {};
    const slidesRaw = Array.isArray(contentOut.slides)
      ? contentOut.slides
      : result.slidesContent;
    result = {
      ...result,
      brand: applied.brand ?? brandKit.name,
      content: contentOut as GenerateCarouselResult["content"],
      slidesContent: slidesRaw as GenerateCarouselResult["slidesContent"],
      fabricDoc: applied.fabric ?? result.fabricDoc,
    };
  }

  const fabric = await readFabricExport(result);
  let document = fabric ? infinityDocumentFromFabricExport(fabric) : null;

  const httpPreviews = result.slidesContent
    .map((slide) => slide.imageUrl?.trim() ?? "")
    .filter(
      (url) =>
        /^https?:\/\//i.test(url) || /^data:image\//i.test(url),
    )
    .slice(0, 8);

  if (!document && input.format === "text") {
    const content = asRecord(result.content) ?? {};
    document = buildTextPostDocument({
      title: typeof content.title === "string" ? content.title : result.title,
      hook: typeof content.hook === "string" ? content.hook : "",
      body: typeof content.body === "string" ? content.body : "",
      cta: typeof content.cta === "string" ? content.cta : "",
      hashtags: Array.isArray(content.hashtags)
        ? content.hashtags.filter((tag): tag is string => typeof tag === "string")
        : result.assist?.hashtags,
    });
    if (document.objects.length === 0) document = null;
  }

  if (!document) {
    const framed = input.format ? formatUsesSlideFrames(input.format) : true;
    if (httpPreviews.length > 0) {
      document = buildGenerationDocument({
        images: httpPreviews.map((src) => ({ src })),
        format: input.format,
        framed,
      });
    } else {
      const dataUrls = await readSlideImagesAsDataUrls(result);
      if (dataUrls.length === 0) {
        throw new Error("empty carousel");
      }
      document = buildGenerationDocument({
        images: dataUrls.map((src) => ({ src })),
        format: input.format,
        framed,
      });
    }
  }

  const frameCount = Math.max(
    1,
    document.objects.filter(
      (obj) =>
        obj.infinityKind === "frame" ||
        obj.name === "frame" ||
        obj.type === "image",
    ).length || document.objects.length,
  );

  const historyId = crypto.randomUUID();
  const historyItem: GenerationHistoryItem = {
    id: historyId,
    topic: input.topic,
    style: result.style,
    language: result.language,
    brand: result.brand,
    createdAt: new Date().toISOString(),
    frameCount,
    previewUrls: httpPreviews,
    groupId: historyId,
  };

  return {
    document: {
      ...document,
      objects: stampGenerationId(document.objects, historyItem.id),
      generationHistory: [historyItem],
    },
    title: result.title,
    historyItem,
    slidesContent: result.slidesContent,
  };
}
