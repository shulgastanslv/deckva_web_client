/** Count carousel frames inside an infinity (or legacy Fabric) document. */
export function countCarouselFrames(canvasJSON: unknown): number {
  if (!canvasJSON || typeof canvasJSON !== "object") return 1;
  const objects = (canvasJSON as { objects?: unknown }).objects;
  if (!Array.isArray(objects) || objects.length === 0) return 1;

  let frames = 0;
  for (const raw of objects) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const obj = raw as { infinityKind?: unknown; name?: unknown };
    if (obj.infinityKind === "frame" || obj.name === "frame") frames += 1;
  }
  return Math.max(1, frames || 1);
}
