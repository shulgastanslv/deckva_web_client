"use client";

import { useEffect, useState } from "react";

import {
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
