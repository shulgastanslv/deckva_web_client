"use client";

import { StudioPromptInput } from "@/components/studio/studio-prompt-input";

export function StudioHome() {
  return (
    <div className="relative flex h-full min-h-0 min-w-0 flex-col overflow-x-hidden overflow-y-auto bg-background dark:bg-muted/20">
      <div className="flex min-h-full min-w-0 w-full flex-1 flex-col items-center justify-center px-3 py-10 sm:px-4 sm:py-10 md:px-8">
        <StudioPromptInput />
      </div>
    </div>
  );
}
