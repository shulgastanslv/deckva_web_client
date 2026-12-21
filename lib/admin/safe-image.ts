import { aiBaseUrl } from "@/lib/ai/client";
import {
  MEDIA_ASSET_MAX_BYTES,
  MEDIA_ASSET_MAX_DATA_URL,
} from "@/lib/assets/media-asset-schema";

const RASTER_DATA_URL = /^data:image\/(png|jpe?g|webp|gif);base64,/i;
const RASTER_MIME = /^image\/(png|jpe?g|webp|gif)$/;
const ALLOWED_HOSTS = new Set([
  "images.unsplash.com",
  "plus.unsplash.com",
  "images.are.na",
  "d2w9rnfcy7mm78.cloudfront.net",
  "arena-images.s3.amazonaws.com",
]);

function aiHostname(): string | null {
  try {
    return new URL(aiBaseUrl()).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/** Hosts the seed publisher may fetch when turning a frame preview into a data URL. */
export function isAllowedSeedImageUrl(raw: string): boolean {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.username || url.password) return false;
  const host = url.hostname.toLowerCase();
  const ai = aiHostname();
  if (ai && host === ai) {
    return url.protocol === "https:" || url.protocol === "http:";
  }
  if (url.protocol !== "https:") return false;
  if (ALLOWED_HOSTS.has(host)) return true;
  return host === "are.na" || host.endsWith(".are.na");
}

async function fetchAllowed(url: string, hops: number): Promise<Response | null> {
  if (hops > 3 || !isAllowedSeedImageUrl(url)) return null;
  const response = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(8_000),
  });
  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get("location");
    if (!location) return null;
    let next: string;
    try {
      next = new URL(location, url).toString();
    } catch {
      return null;
    }
    return fetchAllowed(next, hops + 1);
  }
  return response;
}

/** Raster data URL from a seed preview. Remote fetches stay on the image allowlist. */
export async function rasterSeedPreview(
  src: string | null | undefined,
): Promise<string | null> {
  const value = src?.trim();
  if (!value) return null;
  if (RASTER_DATA_URL.test(value)) {
    if (value.length > MEDIA_ASSET_MAX_DATA_URL) return null;
    return value;
  }
  if (!isAllowedSeedImageUrl(value)) return null;
  try {
    const response = await fetchAllowed(value, 0);
    if (!response?.ok) return null;
    const mime = (response.headers.get("content-type") ?? "")
      .split(";")[0]
      ?.trim()
      .toLowerCase();
    if (!mime || !RASTER_MIME.test(mime)) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length === 0 || bytes.length > MEDIA_ASSET_MAX_BYTES) return null;
    const dataUrl = `data:${mime};base64,${bytes.toString("base64")}`;
    if (dataUrl.length > MEDIA_ASSET_MAX_DATA_URL) return null;
    return dataUrl;
  } catch {
    return null;
  }
}
