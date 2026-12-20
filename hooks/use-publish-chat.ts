"use client";

import { useEffect, useState } from "react";

import {
  peekPublishBusy,
  peekPublishChat,
  subscribePendingPublish,
  type PublishChatState,
} from "@/lib/studio/pending-publish";

export function usePublishChat(): PublishChatState | null {
  const [chat, setChat] = useState<PublishChatState | null>(() =>
    peekPublishChat(),
  );

  useEffect(() => {
    const sync = () => setChat(peekPublishChat());
    sync();
    return subscribePendingPublish(sync);
  }, []);

  return chat?.draft.layout === "carousel" ? chat : null;
}

export function usePublishBusy(): boolean {
  const [busy, setBusy] = useState(() => peekPublishBusy());

  useEffect(() => {
    const sync = () => setBusy(peekPublishBusy());
    sync();
    return subscribePendingPublish(sync);
  }, []);

  return busy;
}
