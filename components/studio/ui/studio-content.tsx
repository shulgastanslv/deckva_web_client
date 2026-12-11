import type { ReactNode } from "react";

import { mobileDockClearance } from "@/components/studio/ui/mobile-glass";
import { cn } from "@/lib/utils";

/** Page H1 — home greeting, browse, community, brand kit, connectors. */
export const studioPageTitleClass =
  "text-[1.65rem] font-medium leading-tight tracking-tight text-foreground sm:text-[1.85rem]";

export const studioPageSubClass =
  "mt-2 text-[14px] text-muted-foreground";

/** Section H2 — recent, templates, brand kit blocks, connectors blocks. */
export const studioSectionTitleClass =
  "text-[18px] font-medium tracking-tight text-foreground";

/** Full-bleed studio pages (home / browse / community / brand / connectors). */
export const studioPageBodyClass = "px-4 pt-6 sm:pt-10 md:px-10";

/**
 * Home prompt width = 3 columns of the 7-col project grid (gap-x-4 = 1rem).
 * 3·((100% − 6·gap) / 7) + 2·gap
 */
export const studioPromptWidthClass =
  "mx-auto w-full md:w-[calc(3*((100%-6rem)/7)+2rem)]";

export function StudioContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col bg-transparent text-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function StudioContentBody({
  children,
  className,
  /** Narrow centered column (default false — full width with page gutters). */
  centered = false,
}: {
  children: ReactNode;
  className?: string;
  centered?: boolean;
}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div
        className={cn(
          // pb clears the floating glass dock on phone
          "min-h-full px-4 pt-4 sm:pt-6 md:px-10 md:pb-12",
          mobileDockClearance,
          centered && "mx-auto w-full max-w-[1060px]",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
