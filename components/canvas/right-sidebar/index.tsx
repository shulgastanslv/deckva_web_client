"use client";

import { InspectorProvider } from "@/components/canvas/right-sidebar/inspector-context";
import { InspectorShell } from "@/components/canvas/right-sidebar/inspector-shell";
import type { RightSidebarProps } from "@/components/canvas/right-sidebar/types";
import { useInspectorState } from "@/components/canvas/right-sidebar/use-inspector";

export function RightSidebar(props: RightSidebarProps) {
  const api = useInspectorState();
  return (
    <InspectorProvider value={api}>
      <InspectorShell {...props} />
    </InspectorProvider>
  );
}

export type { RightSidebarProps } from "@/components/canvas/right-sidebar/types";
