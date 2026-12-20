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
  MakePublicCarousel: "makePublicCarousel",
  MakePrivateCarousel: "makePrivateCarousel",
  Remix: "remix",
  Delete: "delete",
} as const;

export type SelectedObjectActionId =
  (typeof SelectedObjectActionId)[keyof typeof SelectedObjectActionId];

export function selectedObjectActions(
  selected: SelectedCanvasObject,
  options?: { carouselPublic?: boolean },
): SelectedObjectActionId[] {
  const actions: SelectedObjectActionId[] = [];
  if (selected.kind === "text") {
    actions.push(SelectedObjectActionId.Shorter, SelectedObjectActionId.Rewrite);
  } else if (selected.kind === "image") {
    actions.push(SelectedObjectActionId.ReplaceImage);
  } else if (selected.kind === "frame") {
    if (selected.hasBgPhoto) {
      actions.push(SelectedObjectActionId.ReplaceImage);
    }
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
  actions.push(SelectedObjectActionId.MakePublicCarousel);
  if (options?.carouselPublic) {
    actions.push(SelectedObjectActionId.MakePrivateCarousel);
  }
  actions.push(SelectedObjectActionId.Remix);
  actions.push(SelectedObjectActionId.Delete);
  return actions;
}

export function publicSaveKindLabel(
  kind: SelectedCanvasObject["kind"],
): "image" | "slide" | "element" {
  if (kind === "image") return "image";
  if (kind === "frame") return "slide";
  return "element";
}
