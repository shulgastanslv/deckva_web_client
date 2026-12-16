"use client";

import { StudioBrandKitPage } from "@/components/studio/pages/studio-brand-kit-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioBrandKitRoute() {
  return (
    <StudioShell>
      <StudioBrandKitPage />
    </StudioShell>
  );
}
