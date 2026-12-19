"use client";

import { Suspense } from "react";

import { StudioWorksPage } from "@/components/studio/pages/studio-works-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioWorksRoute() {
  return (
    <StudioShell>
      <Suspense fallback={null}>
        <StudioWorksPage />
      </Suspense>
    </StudioShell>
  );
}
