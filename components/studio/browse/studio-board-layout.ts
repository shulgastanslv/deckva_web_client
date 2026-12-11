import { cn } from "@/lib/utils";

/**
 * Single place to tune project / community card boards.
 * Raise `columns` → smaller cards; lower → larger.
 * Call sites should use the helpers below — do not hardcode grid-cols.
 */
export const STUDIO_BOARD = {
  /** Desktop columns (phone stays 2). Home / browse / community / templates. */
  columns: 7,
  /** Main board gaps. */
  gapClass: "gap-x-4 gap-y-6 md:gap-x-5 md:gap-y-8",
  /** Landscape / story cards span 2 cols from md. */
  wideSpanClass: "md:col-span-2",
  /**
   * Narrow panel (library dialog) breakpoints.
   * Full class string — Tailwind JIT will not see `grid-cols-${n}`.
   */
  panelGridClass: "grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4",
} as const;

/** Full literals for JIT — never build `md:grid-cols-${n}` at runtime. */
const BOARD_COLS_CLASS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-4",
  5: "grid-cols-2 md:grid-cols-5",
  6: "grid-cols-2 md:grid-cols-6",
  7: "grid-cols-2 md:grid-cols-7",
  8: "grid-cols-2 md:grid-cols-8",
  9: "grid-cols-2 md:grid-cols-9",
  10: "grid-cols-2 md:grid-cols-10",
};

/** Column classes only (phone 2 + desktop N). */
export function studioBoardColsClass(
  columns: number = STUDIO_BOARD.columns,
): string {
  return (
    BOARD_COLS_CLASS[columns] ??
    BOARD_COLS_CLASS[STUDIO_BOARD.columns] ??
    "grid-cols-2 md:grid-cols-7"
  );
}

/** Full main-board className: grid + gaps + columns. */
export function studioBoardClass(options?: {
  columns?: number;
  className?: string;
}): string {
  return cn(
    "grid items-start",
    STUDIO_BOARD.gapClass,
    studioBoardColsClass(options?.columns),
    options?.className,
  );
}

/** Grid inside a narrow dialog / sheet. */
export function studioBoardPanelClass(className?: string): string {
  return cn("grid items-start", STUDIO_BOARD.panelGridClass, className);
}
