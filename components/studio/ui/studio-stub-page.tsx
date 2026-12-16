"use client";

import { StudioShell } from "@/components/studio/studio-shell";
import {
  StudioContent,
  StudioContentBody,
  studioPageBodyClass,
} from "@/components/studio/ui/studio-content";

export function StudioStubPage({ title }: { title: string }) {
  return (
    <StudioShell>
      <StudioContent>
        <StudioContentBody className={studioPageBodyClass}>
          <h1 className="text-lg font-medium text-foreground">{title}</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">Soon</p>
        </StudioContentBody>
      </StudioContent>
    </StudioShell>
  );
}
