import { toast } from "sonner";

import { createEmptyCanvas } from "@/actions/canvas";
import { startGenerateCanvas } from "@/actions/generate-canvas";
import { stashPendingAssetIds } from "@/lib/studio/pending-assets";
import { stashStudioIntent } from "@/lib/studio/pending-intent";
import {
  localizeChipTheme,
  pickRandomChipTheme,
  topicHasChipTheme,
} from "@/lib/studio/style-chip-themes";
import { useInfinityStore } from "@/store/useInfinityStore";
import { studioEditorPath } from "@/lib/keys";
import { messages } from "@/lib/messages";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import { applySkillToTopic, extractSkillFacts } from "@/lib/studio/skill-facts";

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
  const themeStyle = host.selectedStyleName ?? facts.styleName;
  const theme = pickRandomChipTheme(themeStyle);
  const topicWithTheme =
    theme && !topicHasChipTheme(host.topic, themeStyle, host.locale)
      ? `${host.topic}\n\n${localizeChipTheme(theme, host.locale, "prompt")}`
      : host.topic;
  const topicWithSkill = applySkillToTopic(topicWithTheme, host.activeCommand);
  const title = host.topic.slice(0, 120);
  const slidesCount =
    host.activeCommand?.slidesCount ?? facts.slidesCount ?? 6;
  const commandIntent = intentFromCommand(
    host.activeCommand,
    host.selectedStyleName,
  );
  const styleName = commandIntent.styleName ?? facts.styleName;
  const mediaOnly =
    commandIntent.builtinSlash === "image" ||
    commandIntent.builtinSlash === "video";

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
    if (!result.success) {
      toast.error(messages.errors.generateCarousel);
      return;
    }

    if (readyIds.length > 0) {
      stashPendingAssetIds(result.id, readyIds);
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
      builtinSlash: commandIntent.builtinSlash,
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
