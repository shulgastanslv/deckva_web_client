const UNTITLED_TITLES = new Set([
  "untitled",
  "untitled carousel",
  "без названия",
  "карусель без названия",
  "без назвы",
  "карусель без назвы",
]);

/** True when the stored title is empty or a default untitled label. */
export function isUntitledCanvasTitle(title: string | null | undefined) {
  const value = title?.trim().toLowerCase() ?? "";
  return !value || UNTITLED_TITLES.has(value);
}

/** Show the locale untitled label instead of a stored default title. */
export function localizedCanvasTitle(
  title: string | null | undefined,
  untitled: string,
) {
  return isUntitledCanvasTitle(title) ? untitled : title!.trim();
}
