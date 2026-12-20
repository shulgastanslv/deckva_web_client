import type { FabricObject } from "fabric";

import type { useInfinityManager } from "@/context/infinity-canvas";

type Manager = ReturnType<typeof useInfinityManager>;

export function transformTextCase(
  manager: Manager,
  mode: "upper" | "lower" | "title",
) {
  const objects = (manager?.getActiveObjects() ?? []) as Array<
    FabricObject & { text?: string }
  >;
  const texts = objects.filter((obj) => typeof obj.text === "string");
  if (texts.length === 0) return;
  for (const obj of texts) {
    const text = obj.text ?? "";
    const next =
      mode === "upper"
        ? text.toUpperCase()
        : mode === "lower"
          ? text.toLowerCase()
          : text.replace(/\S+/g, (word) => {
              const lower = word.toLocaleLowerCase();
              return lower.charAt(0).toLocaleUpperCase() + lower.slice(1);
            });
    obj.set({ text: next });
  }
  manager?.canvas.requestRenderAll();
  manager?.commit();
}

const BULLET_RE = /^\s*[•\-–—]\s+/;
const ORDERED_RE = /^\s*\d+[.)]\s+/;

export function applyTextList(manager: Manager, mode: "bullet" | "ordered") {
  const objects = (manager?.getActiveObjects() ?? []) as Array<
    FabricObject & { text?: string }
  >;
  const texts = objects.filter((obj) => typeof obj.text === "string");
  if (texts.length === 0) return;
  for (const obj of texts) {
    const lines = (obj.text ?? "").split("\n");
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
  }
  manager?.canvas.requestRenderAll();
  manager?.commit();
}
