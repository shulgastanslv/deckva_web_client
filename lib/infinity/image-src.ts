import type { Canvas, FabricImage, FabricObject } from "fabric";

export function isBlobSrc(src: unknown): boolean {
  return typeof src === "string" && src.startsWith("blob:");
}

function isImageObject(obj: FabricObject): obj is FabricImage {
  return obj.type === "image" || obj.type === "Image";
}

function walkJsonObjects(
  objects: Record<string, unknown>[],
  visit: (obj: Record<string, unknown>) => Record<string, unknown> | null,
): Record<string, unknown>[] {
  const next: Record<string, unknown>[] = [];
  for (const obj of objects) {
    const visited = visit(obj);
    if (!visited) continue;
    if (Array.isArray(visited.objects)) {
      visited.objects = walkJsonObjects(
        visited.objects as Record<string, unknown>[],
        visit,
      );
    }
    next.push(visited);
  }
  return next;
}

/** Drop images whose blob: URL cannot be restored after reload. */
export function stripBlobImageSrcs(
  objects: Record<string, unknown>[],
): Record<string, unknown>[] {
  return walkJsonObjects(objects, (obj) => {
    if (!isBlobSrc(obj.src)) return { ...obj };
    const media =
      typeof obj.infinityMediaSrc === "string" ? obj.infinityMediaSrc.trim() : "";
    if (media.startsWith("data:video/") || media.startsWith("data:audio/")) {
      return { ...obj, src: media };
    }
    return null;
  });
}

export function documentHasBlobImageSrcs(
  objects: Record<string, unknown>[],
): boolean {
  let found = false;
  walkJsonObjects(objects, (obj) => {
    if (isBlobSrc(obj.src)) found = true;
    return obj;
  });
  return found;
}

function collectLiveImages(
  objects: FabricObject[],
  liveById: Map<string, FabricImage>,
  liveImages: FabricImage[],
) {
  for (const obj of objects) {
    if (isImageObject(obj)) {
      liveImages.push(obj);
      const id = (obj as FabricObject & { infinityObjectId?: string })
        .infinityObjectId;
      if (typeof id === "string" && id) liveById.set(id, obj);
    }
    const nested = (obj as FabricObject & { getObjects?: () => FabricObject[] })
      .getObjects?.();
    if (nested?.length) collectLiveImages(nested, liveById, liveImages);
  }
}

/** Rewrite live blob: image sources to data URLs so saves survive reload. */
export function inlineBlobImageSrcs(
  canvas: Canvas,
  objects: Record<string, unknown>[],
): Record<string, unknown>[] {
  const liveById = new Map<string, FabricImage>();
  const liveImages: FabricImage[] = [];
  collectLiveImages(canvas.getObjects(), liveById, liveImages);

  let imageIndex = 0;
  return walkJsonObjects(objects, (obj) => {
    const type = typeof obj.type === "string" ? obj.type.toLowerCase() : "";
    if (type !== "image") return { ...obj };
    const live =
      (typeof obj.infinityObjectId === "string"
        ? liveById.get(obj.infinityObjectId)
        : undefined) ?? liveImages[imageIndex];
    imageIndex += 1;
    const mediaKind =
      typeof obj.infinityMediaKind === "string" ? obj.infinityMediaKind : "";
    if (mediaKind === "video" || mediaKind === "audio") {
      const media =
        typeof obj.infinityMediaSrc === "string"
          ? obj.infinityMediaSrc.trim()
          : "";
      if (media.startsWith("data:")) {
        return { ...obj, src: media, infinityMediaSrc: media };
      }
      return { ...obj };
    }
    if (!isBlobSrc(obj.src) || !live) return { ...obj };
    try {
      const dataUrl = live.toDataURL({
        format: "png",
        multiplier: 1,
        enableRetinaScaling: false,
      });
      return { ...obj, src: dataUrl };
    } catch {
      return { ...obj };
    }
  });
}

export async function fabricImageToDataUrl(img: FabricImage): Promise<string> {
  const src = img.getSrc();
  if (src.startsWith("data:")) return src;
  return img.toDataURL({
    format: "png",
    multiplier: 1,
    enableRetinaScaling: false,
  });
}
