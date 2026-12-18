import type { SelectedCanvasObject } from "@/lib/infinity/selected-object";

export const SelectedObjectActionId = {
  Shorter: "shorter",
  Rewrite: "rewrite",
  ReplaceImage: "replaceImage",
  RestyleSlide: "restyleSlide",
  Recolor: "recolor",
  ApplyAcross: "applyAcross",
  MakePublic: "makePublic",
  MakePrivate: "makePrivate",
  Delete: "delete",
} as const;

export type SelectedObjectActionId =
  (typeof SelectedObjectActionId)[keyof typeof SelectedObjectActionId];

export function selectedObjectActions(
  selected: SelectedCanvasObject,
): SelectedObjectActionId[] {
  const actions: SelectedObjectActionId[] = [];
  if (selected.kind === "text") {
    actions.push(SelectedObjectActionId.Shorter, SelectedObjectActionId.Rewrite);
  } else if (selected.kind === "image") {
    actions.push(SelectedObjectActionId.ReplaceImage);
  } else if (selected.kind === "frame") {
    actions.push(SelectedObjectActionId.RestyleSlide);
  } else if (selected.kind === "shape" || selected.kind === "path") {
    actions.push(SelectedObjectActionId.Recolor);
  }
  if (selected.canApplyAcross) {
    actions.push(SelectedObjectActionId.ApplyAcross);
  }
  actions.push(
    selected.isPublic
      ? SelectedObjectActionId.MakePrivate
      : SelectedObjectActionId.MakePublic,
  );
  actions.push(SelectedObjectActionId.Delete);
  return actions;
}
