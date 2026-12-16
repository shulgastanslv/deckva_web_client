"use client";

import { StudioLibraryPage } from "@/components/studio/library/studio-library-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioLibraryRoute() {
  return (
    <StudioShell>
      <StudioLibraryPage />
    </StudioShell>
  );
}
