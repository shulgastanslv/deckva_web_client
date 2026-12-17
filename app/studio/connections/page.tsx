"use client";

import { Suspense } from "react";

import { StudioConnectionsPage } from "@/components/studio/pages/studio-connections-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioConnectionsRoute() {
  return (
    <StudioShell>
      <Suspense fallback={null}>
        <StudioConnectionsPage />
      </Suspense>
    </StudioShell>
  );
}
