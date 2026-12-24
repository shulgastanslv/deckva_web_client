import {
  emptyInfinityDocument,
  type InfinityDocument,
} from "@/lib/infinity/types";

function textHeight(text: string, size: number, width: number): number {
  const chars = Math.max(3, Math.floor(width / Math.max(8, size * 0.72)));
  const lines = text.split("\n").reduce((sum, part) => {
    if (!part) return sum + 1;
    return sum + Math.max(1, Math.ceil(part.length / chars));
  }, 0);
  return lines * size * 1.42 + 16;
}

/** Place a generated post as one free text object, without a slide frame. */
export function buildTextPostDocument(input: {
  text?: string | null;
  format?: string | null;
}): InfinityDocument {
  const text = (input.text || "").trim();
  if (!text) {
    return emptyInfinityDocument();
  }
  const size = 42;
  return {
    ...emptyInfinityDocument(),
    objects: [
      {
        type: "textbox",
        version: "6.0.0",
        originX: "left",
        originY: "top",
        left: 60,
        top: 48,
        width: 960,
        height: textHeight(text, size, 960),
        text,
        fontSize: size,
        fill: "#171717",
        fontFamily: "Manrope",
        fontWeight: "normal",
        textAlign: "left",
        lineHeight: 1,
        selectable: true,
        editable: true,
        name: "text",
        infinityLayerRole: "text",
      },
    ],
  };
}
