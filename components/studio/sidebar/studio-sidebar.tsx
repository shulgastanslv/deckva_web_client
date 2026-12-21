"use client";

import { StudioRecentCanvases } from "@/components/studio/sidebar/studio-recent-canvases";
import { StudioSidebarChrome } from "@/components/studio/sidebar/studio-sidebar-chrome";
import { NotificationsMenu } from "@/components/studio/notifications-menu";
import { StudioUserNav } from "@/components/studio/studio-user-nav";
import { OverlayScroll } from "@/components/ui/overlay-scroll";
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
        "flex h-full w-full shrink-0 flex-col md:overflow-hidden md:rounded-2xl",
        className,
      )}
    >
      <div className="relative z-20 flex min-h-0 flex-1 flex-col pt-4">
        <StudioSidebarChrome onCollapse={onCollapse} />
        <OverlayScroll className="min-h-0 flex-1">
          <StudioRecentCanvases />
        </OverlayScroll>
        <div className="flex shrink-0 items-center gap-1 px-2.5 pb-2 pt-2">
          <div className="min-w-0 flex-1">
            <StudioUserNav variant="sidebar" />
          </div>
          <NotificationsMenu
            className="hidden md:inline-flex"
            side="right"
            align="end"
          />
        </div>
      </div>
    </aside>
  );
}
