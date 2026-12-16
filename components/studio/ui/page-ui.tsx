import type { ReactNode } from "react";

/** Shared studio content pages (Library, Assets, Connectors, Trash). */

export const studioPageShell =
  "flex h-full w-full min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 py-6 sm:px-8";

export const studioPageTitle =
  "text-[28px] font-semibold tracking-tight text-foreground";

export const studioPageSubtitle = "text-[13px] text-muted-foreground";

export const studioPageHeader =
  "flex flex-wrap items-end justify-between gap-3";

/** Library / trash list: name + date + actions */
export const studioListCols =
  "grid grid-cols-[minmax(0,1fr)_9rem_2.5rem] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_2.5rem]";

/** Trash needs room for restore + delete */
export const studioListColsTrash =
  "grid grid-cols-[minmax(0,1fr)_9rem_5.5rem] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_5.5rem]";

/** Assets: name + status + size + actions */
export const studioListColsAssets =
  "grid grid-cols-[minmax(0,1fr)_7rem_6.5rem_2.5rem] items-center gap-3";

export const studioListHead =
  "sticky top-0 z-10 border-b border-border/40 bg-background px-2 py-2.5 text-[12px] font-normal text-muted-foreground md:bg-studio-panel";

export const studioListRow =
  "rounded-md px-2 py-2.5 transition-colors hover:bg-muted/40";

export const studioListBody = "divide-y divide-border/40";

export function StudioPageFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden">
      <div className={studioPageShell}>{children}</div>
    </div>
  );
}
