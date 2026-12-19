"use client";

import { Suspense, use } from "react";

import { StudioConnectorDetailPage } from "@/components/studio/pages/studio-connector-detail-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioConnectorRoute({
  params,
}: {
  params: Promise<{ provider: string }>;
}) {
  const { provider } = use(params);
  return (
    <StudioShell>
      <Suspense fallback={null}>
        <StudioConnectorDetailPage provider={provider} />
      </Suspense>
    </StudioShell>
  );
}
