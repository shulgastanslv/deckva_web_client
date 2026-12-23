import { toast } from "sonner";

import { createEmptyCanvas } from "@/actions/canvas";
import { startGenerateCanvas } from "@/actions/generate-canvas";
import { stashPendingAssetIds, fileToDataUrl } from "@/lib/studio/pending-assets";
import { stashPendingAgentFiles } from "@/lib/studio/pending-agent-files";
import { clipAgentFiles, isAgentDocumentFile } from "@/lib/ai/files";
import { defaultSlidesCount } from "@/lib/ai/formats";
import {
  clipPipelineSlidesCount,
  clipPipelineStyleName,
  clipPipelineTopic,
} from "@/lib/studio/generation-pipeline";
import { stashStudioIntent } from "@/lib/studio/pending-intent";
import { useInfinityStore } from "@/store/useInfinityStore";
import { studioEditorPath } from "@/lib/keys";
import { messages } from "@/lib/messages";
import {
  resolveAgentFormat,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import {
  extractSkillFacts,
  pipelineTopicWithSkill,
} from "@/lib/studio/skill-facts";

import { intentFromCommand } from "./helpers";
import type { AttachedAsset } from "./types";

export async function startPromptGenerate(host: {
  busy: boolean;
  uploadsBusy: boolean;
  topic: string;
  status: string;
  attached: AttachedAsset[];
  selectedStyleName: string | null;
  locale: string;
  language: "ru" | "en" | "be";
  activeCommand: ChatCommand | null;
  thinking: boolean;
  tPrompt: {
    (key: string): string;
    has: (key: string) => boolean;
  };
  setAuthOpen: (open: boolean) => void;
  setBusy: (busy: boolean) => void;
  setValue: (value: string) => void;
  clearActiveCommand: () => void;
  clearAttached: () => void;
  push: (href: string) => void;
}) {
  if (host.busy || host.uploadsBusy) return;
  if (host.topic.length < 2) {
    toast.error(
      host.tPrompt.has("topicRequired")
        ? host.tPrompt("topicRequired")
        : messages.errors.topicRequired,
    );
    return;
  }
  if (host.status !== "authenticated") {
    host.setAuthOpen(true);
    return;
  }

  const readyIds = host.attached
    .filter((row) => row.status === "ready" && row.assetId)
    .map((row) => row.assetId!);

  const facts = extractSkillFacts(host.activeCommand?.promptTemplate);
  const topicWithSkill = pipelineTopicWithSkill(
    host.topic,
    host.activeCommand,
  );
  if (topicWithSkill.length < 2) {
    toast.error(
      host.tPrompt.has("topicRequired")
        ? host.tPrompt("topicRequired")
        : messages.errors.topicRequired,
    );
    return;
  }
  const title =
    clipPipelineTopic(host.topic).slice(0, 120) || topicWithSkill.slice(0, 120);
  const commandIntent = intentFromCommand(
    host.activeCommand,
    host.selectedStyleName,
  );
  const format = resolveAgentFormat(host.activeCommand);
  const slidesCount = clipPipelineSlidesCount(
    host.activeCommand?.slidesCount ??
      facts.slidesCount ??
      defaultSlidesCount(format),
    defaultSlidesCount(format),
  );
  const styleName = clipPipelineStyleName(
    commandIntent.styleName ?? facts.styleName,
  );
  const mediaOnly = format === "image" || format === "video";

  host.setBusy(true);
  try {
    const result = mediaOnly
      ? await createEmptyCanvas({ title, isPublic: false })
      : await startGenerateCanvas({
          topic: topicWithSkill,
          title,
          language: host.language,
          slidesCount,
          styleName,
          isPublic: false,
        });
    if (result.success === false) {
      toast.error(result.error || messages.errors.generateCarousel);
      return;
    }

    if (readyIds.length > 0) {
      stashPendingAssetIds(result.id, readyIds);
    }
    const docs = host.attached.filter(
      (row) => row.status === "ready" && isAgentDocumentFile(row.file),
    );
    if (docs.length > 0) {
      const files = clipAgentFiles(
        await Promise.all(
          docs.map(async (row) => ({
            name: row.name,
            dataUrl: await fileToDataUrl(row.file),
          })),
        ),
      );
      stashPendingAgentFiles(result.id, files);
    }

    const brandState = useInfinityStore.getState();
    const brand =
      host.activeCommand?.brandHandle?.trim() ||
      facts.brandHandle ||
      brandState.brandKitName;
    stashStudioIntent({
      type: "generate",
      canvasId: result.id,
      topic: topicWithSkill,
      title: result.title,
      slidesCount,
      styleName,
      language: host.language,
      brand,
      brandKitId: brandState.brandKitId,
      flow: "chat",
      thinking: mediaOnly ? false : host.thinking,
      skipQuestions: mediaOnly || !host.thinking,
      personalStyleId: commandIntent.personalStyleId,
      builtinSlash:
        commandIntent.builtinSlash ??
        (format === "auto" ? null : format),
      format,
    });
    useInfinityStore.getState().setCanvasRevealed(false);
    useInfinityStore.getState().setGenerating(false);

    host.setValue("");
    host.clearActiveCommand();
    host.clearAttached();
    host.push(studioEditorPath(result.id));
  } catch (error) {
    toast.error(
      error instanceof Error ? error.message : host.tPrompt("generating"),
    );
  } finally {
    host.setBusy(false);
  }
}
