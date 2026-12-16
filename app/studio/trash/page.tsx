"use client";

import { StudioTrashPage } from "@/components/studio/library/studio-trash-page";
import { StudioShell } from "@/components/studio/studio-shell";

export default function StudioTrashRoute() {
  return (
    <StudioShell>
      <StudioTrashPage />
    </StudioShell>
  );
}
