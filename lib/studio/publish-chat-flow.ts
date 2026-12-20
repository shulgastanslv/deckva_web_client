import { toast } from "sonner";

import {
  carouselPublishSignature,
  writePublishedCarouselSignature,
} from "@/lib/studio/carousel-publish-sync";
import {
  clearPendingPublish,
  isPublishSkip,
  peekPublishBusy,
  peekPublishChat,
  setPublishBusy,
  updatePublishChat,
  type PublishChatStep,
} from "@/lib/studio/pending-publish";
import { publishDraftWork } from "@/lib/studio/publish-selection";
import { emitPublicFeed } from "@/store/events";
import { useInfinityStore } from "@/store/useInfinityStore";

const NEXT: Record<PublishChatStep, PublishChatStep | null> = {
  title: "description",
  description: "details",
  details: "style",
  style: null,
};

export async function answerPublishChat(
  raw: string,
  styleId?: string,
): Promise<"ignored" | "step" | { published: true; title: string; updated: boolean }> {
  const chat = peekPublishChat();
  if (!chat || chat.draft.layout !== "carousel" || peekPublishBusy()) {
    return "ignored";
  }
  const publishedTitle = chat.title.trim() || chat.draft.defaultTitle;
  const updated = Boolean(chat.draft.existingId);

  const text = raw.trim();
  if (chat.step === "title") {
    const title = text || chat.title || chat.draft.defaultTitle;
    updatePublishChat({ title: title.slice(0, 160), step: "description" });
    return "step";
  }
  if (chat.step === "description") {
    updatePublishChat({
      description: isPublishSkip(text) ? "" : text.slice(0, 2000),
      step: "details",
    });
    return "step";
  }
  if (chat.step === "details") {
    updatePublishChat({
      details: isPublishSkip(text) ? "" : text.slice(0, 2000),
      step: "style",
    });
    return "step";
  }

  const style = (styleId || text).trim();
  if (!style) return "step";
  const details = [`style=${style}`, chat.details].filter(Boolean).join("\n");
  setPublishBusy(true);
  let result: Awaited<ReturnType<typeof publishDraftWork>>;
  try {
    result = await publishDraftWork(chat.draft, {
      title: publishedTitle,
      description: chat.description,
      details,
    });
  } finally {
    setPublishBusy(false);
  }
  if (result.success === false) {
    toast.error(result.error);
    return "step";
  }
  if (chat.draft.layout === "carousel") {
    useInfinityStore.getState().setPublic(true);
  }
  const canvasId = chat.draft.canvasId;
  const doc = useInfinityStore.getState().document;
  if (canvasId && doc) {
    writePublishedCarouselSignature(canvasId, carouselPublishSignature(doc));
  }
  emitPublicFeed();
  clearPendingPublish();
  return { published: true, title: publishedTitle, updated };
}

export function publishChatNextStep(step: PublishChatStep) {
  return NEXT[step];
}
