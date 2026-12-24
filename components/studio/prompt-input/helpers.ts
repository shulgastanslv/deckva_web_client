import type { AttachedAsset } from "./types";

export function revokeAttachedPreviews(assets: AttachedAsset[]) {
  for (const asset of assets) {
    if (asset.previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(asset.previewUrl);
    }
  }
}

export function uploadsAreBusy(attached: AttachedAsset[]) {
  return attached.some(
    (row) => row.status === "uploading" || row.status === "processing",
  );
}
