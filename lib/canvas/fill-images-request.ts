export const FILL_IMAGES_EVENT = "editor:fill-images";

export function requestFillImagesDialog() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(FILL_IMAGES_EVENT));
}
