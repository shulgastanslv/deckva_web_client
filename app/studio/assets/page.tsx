"use client";

import { StudioAssetsPage } from "@/components/studio/pages/studio-assets-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioAssetsRoute() {
  return (
    <StudioShell>
      <StudioAssetsPage />
    </StudioShell>
  );
}
