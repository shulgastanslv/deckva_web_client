"use client";

import { useState } from "react";

import { StudioRecentCanvases } from "@/components/studio/sidebar/studio-recent-canvases";
import { StudioSidebarNew } from "@/components/studio/sidebar/studio-sidebar-new";
import { StudioUserNav } from "@/components/studio/studio-user-nav";
import { cn } from "@/lib/utils";

export function StudioSidebar({ className }: { className?: string }) {
  const [query, setQuery] = useState("");

  return (
    <aside
      data-tour="sidebar"
      className={cn(
        "flex h-full w-full shrink-0 flex-col md:overflow-hidden md:rounded-2xl",
        className,
      )}
    >
      <div className="relative z-20 flex min-h-0 flex-1 flex-col pt-3">
        <StudioSidebarNew query={query} onQueryChange={setQuery} />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <StudioRecentCanvases query={query} />
        </div>
        <div className="shrink-0 px-2.5 pb-3 pt-2">
          <StudioUserNav variant="sidebar" />
        </div>
      </div>
    </aside>
  );
}
