"use client";

import { StudioConnectionsPage } from "@/components/studio/pages/studio-connections-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioConnectionsRoute() {
  return (
    <StudioShell>
      <StudioConnectionsPage />
    </StudioShell>
  );
}
