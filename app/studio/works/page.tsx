"use client";

import { StudioWorksPage } from "@/components/studio/pages/studio-works-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioWorksRoute() {
  return (
    <StudioShell>
      <StudioWorksPage />
    </StudioShell>
  );
}
