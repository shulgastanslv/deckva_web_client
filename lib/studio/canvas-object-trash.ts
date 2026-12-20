type CanvasObjectRecord = Record<string, unknown>;

function asRecord(value: unknown): CanvasObjectRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as CanvasObjectRecord;
}

export function canvasObjectsOf(canvasJSON: unknown): CanvasObjectRecord[] {
  const record = asRecord(canvasJSON);
  if (!record || !Array.isArray(record.objects)) return [];
  return record.objects.flatMap((item) => {
    const obj = asRecord(item);
    return obj ? [obj] : [];
  });
}

export function canvasObjectKey(obj: CanvasObjectRecord, index: number): string {
  const id = obj.infinityObjectId;
  if (typeof id === "string" && id.trim()) return id.trim();
  const type = typeof obj.type === "string" ? obj.type : "object";
  const left = typeof obj.left === "number" ? Math.round(obj.left) : 0;
  const top = typeof obj.top === "number" ? Math.round(obj.top) : 0;
  return `anon:${index}:${type}:${left}:${top}`;
}

export function isTrashableCanvasObject(obj: CanvasObjectRecord): boolean {
  return obj.infinitySkeleton !== true;
}

export function canvasObjectLabel(obj: CanvasObjectRecord): string {
  const text = typeof obj.text === "string" ? obj.text.trim() : "";
  if (text) return text.slice(0, 80);
  const kind =
    typeof obj.infinityKind === "string" && obj.infinityKind.trim()
      ? obj.infinityKind.trim()
      : typeof obj.type === "string"
        ? obj.type
        : "object";
  return kind;
}

export function canvasObjectKind(obj: CanvasObjectRecord): string {
  if (typeof obj.infinityKind === "string" && obj.infinityKind.trim()) {
    return obj.infinityKind.trim();
  }
  if (typeof obj.type === "string" && obj.type.trim()) return obj.type.trim();
  return "object";
}

export function diffRemovedCanvasObjects(
  previous: unknown,
  next: unknown,
): Array<{
  objectKey: string;
  label: string;
  kind: string;
  payload: CanvasObjectRecord;
}> {
  const nextKeys = new Set(
    canvasObjectsOf(next).map((obj, index) => canvasObjectKey(obj, index)),
  );
  const removed: Array<{
    objectKey: string;
    label: string;
    kind: string;
    payload: CanvasObjectRecord;
  }> = [];
  canvasObjectsOf(previous).forEach((obj, index) => {
    if (!isTrashableCanvasObject(obj)) return;
    const objectKey = canvasObjectKey(obj, index);
    if (nextKeys.has(objectKey)) return;
    removed.push({
      objectKey,
      label: canvasObjectLabel(obj),
      kind: canvasObjectKind(obj),
      payload: obj,
    });
  });
  return removed;
}

export function presentCanvasObjectKeys(canvasJSON: unknown): string[] {
  return canvasObjectsOf(canvasJSON).map((obj, index) =>
    canvasObjectKey(obj, index),
  );
}
