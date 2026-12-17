"use client";

import { StudioChatsPage } from "@/components/studio/pages/studio-chats-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioChatsRoute() {
  return (
    <StudioShell>
      <StudioChatsPage />
    </StudioShell>
  );
}
