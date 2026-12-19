"use client";

import { Suspense } from "react";

import { StudioChatsPage } from "@/components/studio/pages/studio-chats-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioChatsRoute() {
  return (
    <StudioShell>
      <Suspense fallback={null}>
        <StudioChatsPage />
      </Suspense>
    </StudioShell>
  );
}
