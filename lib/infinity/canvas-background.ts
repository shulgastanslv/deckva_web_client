/** Matches `--wash-3` in `app/globals.css` (light / dark). */
export const CANVAS_BG_LIGHT = "#f5f5f5";
export const CANVAS_BG_DARK = "#121212";

export function canvasBackgroundForTheme(
  theme: string | undefined,
): string {
  return theme === "dark" ? CANVAS_BG_DARK : CANVAS_BG_LIGHT;
}

export function isThemeCanvasBackground(color: string): boolean {
  return color === CANVAS_BG_LIGHT || color === CANVAS_BG_DARK;
}

/** Deterministic store default — theme wash is applied via CSS until a custom color is set. */
export function defaultCanvasBackground(): string {
  return CANVAS_BG_LIGHT;
}
