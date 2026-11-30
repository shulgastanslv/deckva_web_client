"use client";

import type { Dispatch, SetStateAction } from "react";
import type { FabricObject } from "fabric";
import { useCanvasManager } from "@/context/canvas-manager";
import { applyList, applySelectionStyle, writeFormattedText, type ListKind } from "@/lib/canvas/text-format";
import type { TextStyles } from "@/lib/canvas/text-flow";
import { refreshMask } from "@/lib/canvas/object-appearance";
import {
  applyParagraphFit,
  refactorText,
  type TextRefactorKind,
} from "@/lib/canvas/text-refactor";
import type { InspectedProperties } from "@/components/canvas/right-sidebar/types";

type SetForm = Dispatch<SetStateAction<InspectedProperties | null>>;

export function useTextActions(
  formValues: InspectedProperties | null,
  setFormValues: SetForm,
  updateSelected: (patch: Partial<FabricObject>) => void,
  updateProp: (key: keyof InspectedProperties, value: unknown, fabricKey?: string) => void,
  canvasWidth: number,
) {
  const manager = useCanvasManager();

  const toggleTextStyle = (kind: "bold" | "italic" | "underline") => {
    if (!formValues) return;
    const next =
      kind === "bold" ? !formValues.isBold : kind === "italic" ? !formValues.isItalic : !formValues.isUnderline;
    const patch =
      kind === "bold"
        ? { fontWeight: next ? "bold" : "normal" }
        : kind === "italic"
          ? { fontStyle: next ? "italic" : "normal" }
          : { underline: next };
    const active = manager?.getActiveObject();
    if (active && applySelectionStyle(active, patch)) {
      refreshMask(active);
      manager?.canvas.requestRenderAll();
      manager?.commit();
      return;
    }
    if (kind === "bold") {
      setFormValues((prev) => (prev ? { ...prev, isBold: next } : null));
      updateSelected({ fontWeight: next ? "bold" : "normal" } as Partial<FabricObject>);
    } else if (kind === "italic") {
      setFormValues((prev) => (prev ? { ...prev, isItalic: next } : null));
      updateSelected({ fontStyle: next ? "italic" : "normal" } as Partial<FabricObject>);
    } else {
      updateProp("isUnderline", next, "underline");
    }
  };

  const applyTextList = (kind: ListKind) => {
    const active = manager?.getActiveObject();
    if (!active || !manager || formValues?.text == null) return;
    const styles = (active as FabricObject & { styles?: TextStyles }).styles;
    const next = applyList(formValues.text, styles, kind);
    writeFormattedText(active, next.text, next.styles);
    refreshMask(active);
    setFormValues((prev) => (prev ? { ...prev, text: next.text } : null));
    manager.canvas.requestRenderAll();
    manager.commit();
  };

  const applyTextRefactor = (kind: TextRefactorKind) => {
    const active = manager?.getActiveObject();
    if (!active || !manager || formValues?.text == null) return;
    if (kind === "paragraphs") {
      const changed = applyParagraphFit(active, canvasWidth, { force: true });
      if (!changed) return;
      const nextText = (active as FabricObject & { text?: string }).text ?? formValues.text;
      refreshMask(active);
      setFormValues((prev) => (prev ? { ...prev, text: nextText, textAlign: "left" } : null));
      manager.canvas.requestRenderAll();
      manager.commit();
      return;
    }
    const next = refactorText(formValues.text, kind);
    if (next === formValues.text) return;
    writeFormattedText(active, next, (active as FabricObject & { styles?: TextStyles }).styles);
    refreshMask(active);
    setFormValues((prev) => (prev ? { ...prev, text: next } : null));
    manager.canvas.requestRenderAll();
    manager.commit();
  };

  return { toggleTextStyle, applyTextList, applyTextRefactor };
}
