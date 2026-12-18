"use client";

import { OverlayScroll } from "@/components/ui/overlay-scroll";
import { StudioPromptInput } from "@/components/studio/studio-prompt-input";
import { StudioPublicMasonry } from "@/components/studio/studio-public-masonry";

export function StudioHome() {
  return (
    <OverlayScroll className="h-full min-h-0 min-w-0">
      <div className="flex min-w-0 w-full flex-col items-center px-4 pb-10 pt-4 sm:px-6 sm:pt-8 md:px-8">
        <StudioPromptInput />
        <StudioPublicMasonry />
      </div>
    </OverlayScroll>
  );
}
