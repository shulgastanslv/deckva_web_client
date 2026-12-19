export function asCssColor(value: unknown, fallback: string) {
  if (typeof value === "string" && value && value !== "transparent") return value;
  return fallback;
}
