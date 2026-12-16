"use client";

import { Suspense } from "react";

import { StudioRecentProjects } from "@/components/studio/sidebar/studio-recent-projects";
import { StudioSidebarNav } from "@/components/studio/sidebar/studio-sidebar-nav";
import { StudioSidebarSearch } from "@/components/studio/sidebar/studio-sidebar-search";
import { cn } from "@/lib/utils";

export function StudioSidebar({
  search,
  onSearchChange,
  onBlank,
  onTemplates,
  className,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  onBlank: () => void;
  onTemplates?: () => void;
  className?: string;
}) {
  return (
    <aside
      data-tour="sidebar"
      className={cn(
        "flex h-full w-full shrink-0 flex-col md:overflow-hidden md:rounded-2xl",
        className,
      )}
    >
      <div className="relative z-20 flex min-h-0 flex-1 flex-col overflow-y-auto pt-3">
        <StudioSidebarSearch
          search={search}
          onSearchChange={onSearchChange}
          onBlank={onBlank}
          onTemplates={onTemplates}
        />
        <Suspense fallback={<div className="px-2.5" aria-hidden />}>
          <StudioSidebarNav />
        </Suspense>
        <Suspense fallback={null}>
          <StudioRecentProjects />
        </Suspense>
      </div>
    </aside>
  );
}
