export const REPLACE_PHOTO_EVENT = "deckva-replace-photo";

export function requestReplacePhoto() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(REPLACE_PHOTO_EVENT));
}

export function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("read failed"));
    };
    reader.onerror = () => reject(reader.error ?? new Error("read failed"));
    reader.readAsDataURL(file);
  });
}
