"use client";

import { Suspense } from "react";

import { StudioAssetsPage } from "@/components/studio/pages/studio-assets-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioAssetsRoute() {
  return (
    <StudioShell>
      <Suspense fallback={null}>
        <StudioAssetsPage />
      </Suspense>
    </StudioShell>
  );
}
