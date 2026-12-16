"use client";

import { StudioPromptInput } from "@/components/studio/studio-prompt-input";

export function StudioHome() {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto">
      <div className="flex min-h-full flex-1 flex-col items-center justify-center px-4 py-10 md:px-8">
        <StudioPromptInput />
      </div>
    </div>
  );
}
