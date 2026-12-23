import {
  listAiLooksUpstream,
  listAiModelsUpstream,
  listAiTemplatesUpstream,
  listAiTheoryUpstream,
  pingAiUpstream,
  searchAiPhotosUpstream,
} from "@/lib/ai/catalog";
import { getAgentJobStats } from "@/lib/ai/jobs";
import { listMediaModelsUpstream } from "@/lib/ai/media";
import { listAiStylesUpstream } from "@/lib/ai/styles";
import { resolveCatalogStyles } from "@/lib/studio/ai-style-ids";
import { buildDocumentFromGeneration } from "@/lib/studio/build-generated-carousel";
import { draftCanvasTitle } from "@/lib/infinity/build-generation-document";
import { emptyInfinityDocument } from "@/lib/infinity/types";
import { prisma } from "@/lib/prisma";
import { recordGenerationJob } from "@/lib/admin/jobs";
import {
  assertGenerationAllowed,
  generationLimitMessage,
} from "@/lib/generation-limit";
import { resolveBrandForUser } from "@/lib/studio/resolve-brand";
import type { Prisma } from "@/lib/generated/prisma/client";
import { CacheTag, canvasCacheTag, studioEditorPath } from "@/lib/keys";
import { touchStudioCache } from "@/lib/server/revalidate";
import { listCanvasesForUser } from "@/server/canvases";
import { SITE_URL } from "@/lib/seo/og";
import { asRecord, asString } from "@/lib/mcp/jsonrpc";

export type McpToolDef = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
};

export const DECKVA_MCP_TOOLS: McpToolDef[] = [
  {
    name: "deckva_list_canvases",
    description: "List the signed-in user's carousels.",
    inputSchema: {
      type: "object",
      properties: {
        take: { type: "number", minimum: 1, maximum: 50 },
      },
    },
  },
  {
    name: "deckva_get_canvas",
    description: "Get a carousel title, dates, and editor link.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
    },
  },
  {
    name: "deckva_create_canvas",
    description: "Create an empty carousel canvas.",
    inputSchema: {
      type: "object",
      properties: { title: { type: "string" } },
    },
  },
  {
    name: "deckva_list_styles",
    description: "List carousel styles available for generation.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "deckva_list_brand_kits",
    description: "List the user's brand kits.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "deckva_search_photos",
    description: "Search reference photos for a topic through deckva_ai.",
    inputSchema: {
      type: "object",
      properties: {
        topic: { type: "string" },
        count: { type: "number", minimum: 1, maximum: 12 },
      },
      required: ["topic"],
    },
  },
  {
    name: "deckva_ai_catalog",
    description:
      "Health, model routes, theory notes, media models, and generation queue stats.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "deckva_generate_carousel",
    description:
      "Generate a carousel from a topic. Uses the account generation quota.",
    inputSchema: {
      type: "object",
      properties: {
        topic: { type: "string" },
        slidesCount: { type: "number", minimum: 1, maximum: 12 },
        styleName: { type: "string" },
        language: { type: "string", enum: ["ru", "en", "be"] },
        brandKitId: { type: "string" },
      },
      required: ["topic"],
    },
  },
];

function textResult(data: unknown, isError = false) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
    isError,
  };
}

function editorUrl(id: string) {
  return `${SITE_URL}${studioEditorPath(id)}`;
}

export async function callDeckvaMcpTool(
  userId: string,
  name: string,
  args: unknown,
): Promise<{ content: Array<{ type: "text"; text: string }>; isError?: boolean }> {
  const input = asRecord(args) ?? {};

  if (name === "deckva_list_canvases") {
    const take = Math.min(50, Math.max(1, Number(input.take) || 12));
    const canvases = await listCanvasesForUser({
      userId,
      take,
      scope: "active",
    });
    return textResult({
      canvases: canvases.map((row) => ({
        ...row,
        url: editorUrl(row.id),
      })),
    });
  }

  if (name === "deckva_get_canvas") {
    const id = asString(input.id).trim();
    if (!id) return textResult({ error: "id is required" }, true);
    const canvas = await prisma.canvas.findFirst({
      where: { id, userId, trashedAt: null },
      select: {
        id: true,
        title: true,
        isPublic: true,
        updatedAt: true,
        createdAt: true,
      },
    });
    if (!canvas) return textResult({ error: "Canvas not found" }, true);
    return textResult({
      ...canvas,
      createdAt: canvas.createdAt.toISOString(),
      updatedAt: canvas.updatedAt.toISOString(),
      url: editorUrl(canvas.id),
    });
  }

  if (name === "deckva_create_canvas") {
    const title = asString(input.title).trim() || "Untitled carousel";
    const canvas = await prisma.canvas.create({
      data: {
        title: title.slice(0, 120),
        userId,
        isPublic: false,
        canvasJSON: emptyInfinityDocument() as unknown as Prisma.InputJsonValue,
      },
      select: { id: true, title: true },
    });
    touchStudioCache(CacheTag.canvases, canvasCacheTag(canvas.id));
    return textResult({ ...canvas, url: editorUrl(canvas.id) });
  }

  if (name === "deckva_list_styles") {
    const [live, looks, templates] = await Promise.all([
      listAiStylesUpstream().catch(() => []),
      listAiLooksUpstream().catch(() => ({ presentations: [], creatives: [] })),
      listAiTemplatesUpstream().catch(() => []),
    ]);
    const styles = resolveCatalogStyles([
      ...live,
      ...looks.presentations.map((look) => ({
        name: look.id,
        label: look.label,
        description: null,
      })),
      ...looks.creatives.map((look) => ({
        name: look.id,
        label: look.label,
        description: null,
      })),
      ...templates.map((item) => ({
        name: item.id,
        label: item.label,
        description: null,
      })),
    ]);
    return textResult({
      styles: styles.map((style) => ({
        name: style.name,
        label: style.label,
        description: style.description,
      })),
    });
  }

  if (name === "deckva_search_photos") {
    const topic = asString(input.topic).trim();
    if (topic.length < 2) return textResult({ error: "topic is required" }, true);
    const images = await searchAiPhotosUpstream({
      topic,
      count: Math.min(12, Math.max(1, Number(input.count) || 4)),
    });
    return textResult({ images, count: images.length });
  }

  if (name === "deckva_ai_catalog") {
    const [ok, models, theory, media, jobs] = await Promise.all([
      pingAiUpstream().catch(() => false),
      listAiModelsUpstream().catch(() => ({ routes: {} })),
      listAiTheoryUpstream().catch(() => []),
      listMediaModelsUpstream().catch(() => ({
        defaults: {},
        imageModels: [],
        videoModels: [],
      })),
      getAgentJobStats().catch(() => null),
    ]);
    return textResult({
      ok,
      models: models.routes,
      theory,
      media,
      jobs,
    });
  }

  if (name === "deckva_list_brand_kits") {
    const brands = await prisma.brandKit.findMany({
      where: { userId, trashedAt: null },
      orderBy: { updatedAt: "desc" },
      take: 50,
      select: { id: true, name: true, updatedAt: true },
    });
    return textResult({
      brands: brands.map((row) => ({
        id: row.id,
        name: row.name,
        updatedAt: row.updatedAt.toISOString(),
      })),
    });
  }

  if (name === "deckva_generate_carousel") {
    const topic = asString(input.topic).trim();
    if (topic.length < 2) return textResult({ error: "topic is required" }, true);
    const quota = await assertGenerationAllowed(userId);
    if (!quota.ok) {
      return textResult(
        {
          error: generationLimitMessage(
            "Generation limit reached ({used}/{limit}).",
            quota.quota,
          ),
        },
        true,
      );
    }

    const slidesCount = Math.min(
      12,
      Math.max(1, Number(input.slidesCount) || 6),
    );
    const language = ["ru", "en", "be"].includes(asString(input.language))
      ? asString(input.language)
      : "ru";
    const styleName = asString(input.styleName).trim() || null;
    const brandKitId = asString(input.brandKitId).trim() || null;
    const brand = await resolveBrandForUser(userId, null, brandKitId);

    const canvas = await prisma.canvas.create({
      data: {
        title: draftCanvasTitle(topic, "Untitled carousel"),
        userId,
        isPublic: false,
        canvasJSON: emptyInfinityDocument() as unknown as Prisma.InputJsonValue,
      },
      select: { id: true },
    });

    try {
      const built = await buildDocumentFromGeneration({
        topic: topic.slice(0, 2000),
        language,
        slidesCount,
        styleName,
        brand,
        brandKitId,
        userId,
      });
      const title = draftCanvasTitle(built.title || topic, "Untitled carousel");
      await prisma.canvas.update({
        where: { id: canvas.id },
        data: {
          title,
          canvasJSON: built.document as unknown as Prisma.InputJsonValue,
        },
      });
      await recordGenerationJob({
        userId,
        kind: "carousel",
        status: "SUCCESS",
        topic,
        canvasId: canvas.id,
        modelId: styleName,
      });
      touchStudioCache(CacheTag.canvases, canvasCacheTag(canvas.id));
      return textResult({
        id: canvas.id,
        title,
        url: editorUrl(canvas.id),
        frameCount: built.historyItem.frameCount,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Generation failed";
      await recordGenerationJob({
        userId,
        kind: "carousel",
        status: "FAILED",
        topic,
        canvasId: canvas.id,
        error: message,
      });
      return textResult({ error: message, id: canvas.id }, true);
    }
  }

  return textResult({ error: `Unknown tool: ${name}` }, true);
}

export async function listDeckvaMcpResources(userId: string) {
  const canvases = await listCanvasesForUser({
    userId,
    take: 20,
    scope: "active",
  });
  return canvases.map((row) => ({
    uri: `deckva://canvas/${row.id}`,
    name: row.title,
    mimeType: "application/json",
    description: "Deckva carousel",
  }));
}

export async function readDeckvaMcpResource(userId: string, uri: string) {
  const match = /^deckva:\/\/canvas\/([a-z0-9]+)$/i.exec(uri);
  if (!match) throw new Error("Unknown resource");
  const canvas = await prisma.canvas.findFirst({
    where: { id: match[1], userId, trashedAt: null },
    select: { id: true, title: true, updatedAt: true, isPublic: true },
  });
  if (!canvas) throw new Error("Canvas not found");
  return {
    contents: [
      {
        uri,
        mimeType: "application/json",
        text: JSON.stringify({
          id: canvas.id,
          title: canvas.title,
          isPublic: canvas.isPublic,
          updatedAt: canvas.updatedAt.toISOString(),
          url: editorUrl(canvas.id),
        }),
      },
    ],
  };
}

export const DECKVA_MCP_PROMPTS = [
  {
    name: "carousel_brief",
    description: "Turn a topic into a Deckva carousel generation brief.",
    arguments: [
      { name: "topic", description: "What the carousel is about", required: true },
      { name: "audience", description: "Who it is for", required: false },
    ],
  },
];

export function getDeckvaMcpPrompt(name: string, args: unknown) {
  if (name !== "carousel_brief") throw new Error("Unknown prompt");
  const input = asRecord(args) ?? {};
  const topic = asString(input.topic).trim() || "a useful topic";
  const audience = asString(input.audience).trim();
  const text = audience
    ? `Make a Deckva carousel about ${topic} for ${audience}. Keep each slide short and editable.`
    : `Make a Deckva carousel about ${topic}. Keep each slide short and editable.`;
  return {
    description: "Carousel brief",
    messages: [{ role: "user", content: { type: "text", text } }],
  };
}
