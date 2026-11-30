import {
  FabricImage,
  type FabricObject,
  type FabricText,
  Rect,
  type Shadow as FabricShadow,
} from "fabric";
import { iconFill } from "@/lib/canvas/recolor-icon";
import { normalizeFontFamily } from "@/lib/fonts/google-fonts";
import { gradientStops, maskKind } from "@/lib/canvas/object-appearance";
import type { InspectedProperties, TextAlign } from "@/components/canvas/right-sidebar/types";

export function readInspected(subject: FabricObject): InspectedProperties {
  const type = subject.type ?? "object";
  const icon = subject as FabricObject & { swibpIcon?: boolean };
  const painted = icon.swibpIcon ? iconFill(icon) : null;
  const rawFill = subject.fill;
  const fill = painted ?? (typeof rawFill === "string" ? rawFill : "#000000");
  const rawStroke = subject.stroke;
  const stroke = typeof rawStroke === "string" ? rawStroke : "#000000";
  const shadow = subject.shadow as FabricShadow | null;

  const props: InspectedProperties = {
    type,
    fill,
    stroke,
    strokeWidth: subject.strokeWidth ?? 0,
    opacity: subject.opacity ?? 1,
    padding: subject.padding ?? 0,
    angle: Math.round(subject.angle ?? 0),
    width: Math.round((subject.width ?? 0) * (subject.scaleX ?? 1)),
    height: Math.round((subject.height ?? 0) * (subject.scaleY ?? 1)),
    isLocked: Boolean(subject.lockMovementX && subject.lockMovementY),
    hasShadow: !!shadow,
    shadowColor: shadow?.color ?? "#00000040",
    shadowBlur: shadow?.blur ?? 12,
    shadowOffsetX: shadow?.offsetX ?? 0,
    shadowOffsetY: shadow?.offsetY ?? 8,
    blendMode: subject.globalCompositeOperation || "source-over",
    mask: maskKind(subject as FabricObject & { swibpMask?: unknown }),
  };

  const stops = gradientStops(subject.fill);
  if (stops) {
    props.gradientFrom = stops[0];
    props.gradientTo = stops[1];
    props.fill = stops[0];
  }

  if (type === "text" || type === "i-text" || type === "textbox") {
    const textObj = subject as unknown as FabricText;
    props.text = textObj.text ?? "";
    props.fontFamily = normalizeFontFamily(
      typeof textObj.fontFamily === "string" ? textObj.fontFamily : undefined,
    );
    props.fontSize = textObj.fontSize ?? 32;
    props.lineHeight = textObj.lineHeight ?? 1.16;
    props.charSpacing = textObj.charSpacing ?? 0;
    props.textAlign = (textObj.textAlign as TextAlign) ?? "left";
    props.isBold = textObj.fontWeight === "bold" || Number(textObj.fontWeight) >= 700;
    props.isItalic = textObj.fontStyle === "italic";
    props.isUnderline = Boolean(textObj.underline);
    props.backgroundColor =
      typeof textObj.backgroundColor === "string" ? textObj.backgroundColor : "transparent";
  }

  if (type === "rect") {
    props.rx = (subject as unknown as Rect).rx ?? 0;
  }

  if (type === "image") {
    const imgObj = subject as unknown as FabricImage;
    props.src = imgObj.getSrc ? imgObj.getSrc() : "";
    props.rx = (imgObj as unknown as { rx?: number }).rx ?? 0;
  }

  return props;
}
