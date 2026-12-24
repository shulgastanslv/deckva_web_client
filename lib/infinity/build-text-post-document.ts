import { formatFrameSize, parseAgentFormat } from "@/lib/ai/formats";
import { genFrameId } from "@/lib/keys";
import {
  emptyInfinityDocument,
  type InfinityDocument,
} from "@/lib/infinity/types";

const TEXT_PAD = 80;

/** One editable post frame: white slide + wrapped text of the generated copy. */
export function buildTextPostDocument(input: {
  text: string;
  format?: string | null;
}): InfinityDocument {
  const size = formatFrameSize(parseAgentFormat(input.format, "text"));
  const frameId = genFrameId(1);
  const text = input.text.trim();

  return {
    ...emptyInfinityDocument(),
    objects: [
      {
        type: "rect",
        version: "6.0.0",
        originX: "left",
        originY: "top",
        left: 0,
        top: 0,
        width: size.width,
        height: size.height,
        fill: "#ffffff",
        stroke: "#e5e5e5",
        strokeWidth: 1,
        selectable: true,
        name: "frame",
        infinityKind: "frame",
        infinityObjectId: frameId,
        infinityFrameBgColor: "#ffffff",
      },
      {
        type: "textbox",
        version: "6.0.0",
        originX: "left",
        originY: "top",
        left: TEXT_PAD,
        top: TEXT_PAD,
        width: Math.max(120, size.width - TEXT_PAD * 2),
        fontSize: 42,
        lineHeight: 1.25,
        fill: "#171717",
        fontFamily: "Inter, sans-serif",
        text,
        selectable: true,
        editable: true,
        infinityFrameId: frameId,
        infinityObjectId: `${frameId}_text`,
      },
    ],
  };
}
