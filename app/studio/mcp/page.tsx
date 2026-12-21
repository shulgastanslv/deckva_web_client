"use client";

import { StudioMcpPage } from "@/components/studio/pages/studio-mcp-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioMcpRoute() {
  return (
    <StudioShell>
      <StudioMcpPage />
    </StudioShell>
  );
}
