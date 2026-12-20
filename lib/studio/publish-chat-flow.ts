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
  peekPublishEpoch,
  publishWasCancelled,
  setPublishBusy,
  updatePublishChat,
  type PublishChatStep,
} from "@/lib/studio/pending-publish";
import { publishDraftWork } from "@/lib/studio/publish-selection";
import {
  clipPublishTitle,
  composePublishDetails,
  publicWorkStyleId,
} from "@/lib/studio/public-work-style";
import { emitPublicFeed } from "@/store/events";
import { useInfinityStore } from "@/store/useInfinityStore";

const NEXT: Record<PublishChatStep, PublishChatStep | null> = {
  title: "description",
  description: "details",
  details: null,
  style: null,
};

async function finishPublishChat(
  chat: NonNullable<ReturnType<typeof peekPublishChat>>,
  details: string,
) {
  const publishedTitle = clipPublishTitle(
    chat.title.trim() || chat.draft.defaultTitle,
  );
  const updated = Boolean(chat.draft.existingId);
  const style =
    chat.draft.style?.trim() ||
    publicWorkStyleId(null, chat.draft.existingDetails) ||
    chat.style.trim() ||
    null;
  const epoch = peekPublishEpoch();
  setPublishBusy(true);
  let result: Awaited<ReturnType<typeof publishDraftWork>>;
  try {
    result = await publishDraftWork(chat.draft, {
      title: publishedTitle,
      description: chat.description,
      details: composePublishDetails(details, style, chat.draft.groupId),
    });
  } finally {
    setPublishBusy(false);
  }
  if (publishWasCancelled(epoch)) return "ignored" as const;
  if (result.success === false) {
    toast.error(result.error);
    return "step" as const;
  }
  if (chat.draft.layout === "carousel") {
    useInfinityStore.getState().setPublic(true);
  }
  const canvasId = chat.draft.canvasId;
  const doc = useInfinityStore.getState().document;
  if (canvasId && doc) {
    writePublishedCarouselSignature(
      canvasId,
      carouselPublishSignature(
        doc,
        chat.draft.items.map((item) => item.objectId),
      ),
      chat.draft.groupId,
    );
  }
  emitPublicFeed();
  clearPendingPublish();
  return { published: true as const, title: publishedTitle, updated };
}

export async function answerPublishChat(
  raw: string,
  styleId?: string,
): Promise<"ignored" | "step" | { published: true; title: string; updated: boolean }> {
  const chat = peekPublishChat();
  if (!chat || chat.draft.layout !== "carousel" || peekPublishBusy()) {
    return "ignored";
  }

  const text = raw.trim();
  if (chat.step === "title") {
    const title = text || chat.title || chat.draft.defaultTitle;
    updatePublishChat({ title: clipPublishTitle(title), step: "description" });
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
    const details = isPublishSkip(text) ? "" : text.slice(0, 2000);
    updatePublishChat({ details });
    const next = peekPublishChat();
    if (!next) return "ignored";
    return finishPublishChat(next, details);
  }

  const style = (styleId || text).trim();
  if (!style) return "step";
  updatePublishChat({ style });
  const next = peekPublishChat();
  if (!next) return "ignored";
  return finishPublishChat(
    { ...next, draft: { ...next.draft, style } },
    next.details,
  );
}

export function publishChatNextStep(step: PublishChatStep) {
  return NEXT[step];
}
