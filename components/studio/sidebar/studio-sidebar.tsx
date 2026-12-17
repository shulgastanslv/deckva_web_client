"use client";

import { StudioRecentCanvases } from "@/components/studio/sidebar/studio-recent-canvases";
import { StudioSidebarChrome } from "@/components/studio/sidebar/studio-sidebar-chrome";
import { StudioUserNav } from "@/components/studio/studio-user-nav";
import { cn } from "@/lib/utils";

export function StudioSidebar({
  className,
  onCollapse,
}: {
  className?: string;
  onCollapse?: () => void;
}) {
  return (
    <aside
      data-tour="sidebar"
      className={cn(
        "flex h-full w-full shrink-0 flex-col bg-background md:overflow-hidden md:rounded-2xl md:bg-studio-panel",
        className,
      )}
    >
      <div className="relative z-20 flex min-h-0 flex-1 flex-col pt-3">
        <StudioSidebarChrome onCollapse={onCollapse} />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <StudioRecentCanvases />
        </div>
        <div className="shrink-0 px-2.5 pb-2 pt-2">
          <StudioUserNav variant="sidebar" />
        </div>
      </div>
    </aside>
  );
}
