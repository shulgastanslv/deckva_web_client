"use client";

import { Suspense } from "react";

import { StudioAssets } from "@/components/studio/studio-assets";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioAssetsPage() {
  return (
    <StudioShell>
      <Suspense fallback={null}>
        <StudioAssets />
      </Suspense>
    </StudioShell>
  );
}
