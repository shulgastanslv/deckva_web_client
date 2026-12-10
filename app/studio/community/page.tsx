"use client";

import { Suspense } from "react";

import { StudioCommunity } from "@/components/studio/studio-community";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioCommunityPage() {
  return (
    <StudioShell>
      <Suspense fallback={null}>
        <StudioCommunity />
      </Suspense>
    </StudioShell>
  );
}
