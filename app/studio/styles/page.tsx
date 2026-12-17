"use client";

import { StudioStylesPage } from "@/components/studio/pages/studio-styles-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioStylesRoute() {
  return (
    <StudioShell>
      <StudioStylesPage />
    </StudioShell>
  );
}
