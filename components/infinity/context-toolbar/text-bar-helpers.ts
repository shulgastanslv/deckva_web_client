import type { FabricObject } from "fabric";

import type { useInfinityManager } from "@/context/infinity-canvas";

type Manager = ReturnType<typeof useInfinityManager>;

export function transformTextCase(
  manager: Manager,
  mode: "upper" | "lower" | "title",
) {
  const obj = manager?.getActiveObject() as FabricObject & {
    text?: string;
  } | null;
  if (!obj || typeof obj.text !== "string") return;
  const next =
    mode === "upper"
      ? obj.text.toUpperCase()
      : mode === "lower"
        ? obj.text.toLowerCase()
        : obj.text.replace(/\S+/g, (word) => {
            const lower = word.toLocaleLowerCase();
            return lower.charAt(0).toLocaleUpperCase() + lower.slice(1);
          });
  obj.set({ text: next });
  manager?.canvas.requestRenderAll();
  manager?.commit();
}

const BULLET_RE = /^\s*[•\-–—]\s+/;
const ORDERED_RE = /^\s*\d+[.)]\s+/;

export function applyTextList(manager: Manager, mode: "bullet" | "ordered") {
  const obj = manager?.getActiveObject() as FabricObject & {
    text?: string;
  } | null;
  if (!obj || typeof obj.text !== "string") return;
  const lines = obj.text.split("\n");
  const marker = mode === "bullet" ? BULLET_RE : ORDERED_RE;
  const allMarked =
    lines.length > 0 &&
    lines.every((line) => !line.trim() || marker.test(line));

  let order = 0;
  const next = lines
    .map((line) => {
      const stripped = line.replace(BULLET_RE, "").replace(ORDERED_RE, "");
      if (!stripped.trim()) return stripped;
      if (allMarked) return stripped;
      if (mode === "bullet") return `• ${stripped}`;
      order += 1;
      return `${order}. ${stripped}`;
    })
    .join("\n");

  obj.set({ text: next });
  manager?.canvas.requestRenderAll();
  manager?.commit();
}
