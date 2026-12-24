import { aiBaseUrl, fetchAiGet, fetchAiJson } from "@/lib/ai/client";
import { GENERATION_TIMEOUT_MS } from "@/lib/ai/generation-timeout";
import { asRecord, asStringList } from "@/lib/ai/json";
import { MediaKind, type MediaKind as MediaKindT } from "@/lib/studio/chat-types";

export type { MediaKindT as MediaKind };

export type MediaGenerateInput = {
  prompt: string;
  kind?: MediaKindT;
  model?: string | null;
  aspectRatio?: string | null;
  resolution?: string | null;
  duration?: number | null;
  n?: number;
};

export type MediaImageItem = {
  url?: string | null;
  b64_json?: string | null;
  [key: string]: unknown;
};

export type MediaGenerateResult = {
  kind: MediaKindT;
  model: string;
  prompt: string;
  images: MediaImageItem[];
  jobId: string | null;
  status: string | null;
  pollingUrl: string | null;
  id: string | null;
};

export type MediaVideoStatus = {
  kind: typeof MediaKind.Video;
  jobId: string;
  status: string | null;
  progress: unknown;
  urls: string[];
  unsignedUrls: string[];
  error: unknown;
};

export type MediaModelsCatalog = {
  defaults: { image?: string; video?: string };
  imageModels: string[];
  videoModels: string[];
};

function extractImageUrls(images: MediaImageItem[]): string[] {
  const urls: string[] = [];
  for (const item of images) {
    if (typeof item.url === "string" && /^https?:\/\//i.test(item.url)) {
      urls.push(item.url);
      continue;
    }
    if (typeof item.b64_json === "string" && item.b64_json.trim()) {
      urls.push(`data:image/png;base64,${item.b64_json.trim()}`);
    }
  }
  return urls;
}

function parseImages(raw: unknown): MediaImageItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is MediaImageItem =>
      !!item && typeof item === "object" && !Array.isArray(item),
  ) as MediaImageItem[];
}

/** Call deckva_ai `POST /media`. */
export async function generateMediaUpstream(
  input: MediaGenerateInput,
): Promise<MediaGenerateResult> {
  const prompt = input.prompt.trim();
  if (prompt.length < 2) {
    throw new Error("Describe what to generate");
  }

  const kind: MediaKindT =
    input.kind === MediaKind.Video ? MediaKind.Video : MediaKind.Image;
  const payload = await fetchAiJson(
    "/media",
    {
      prompt,
      kind,
      ...(input.model?.trim() ? { model: input.model.trim() } : {}),
      ...(input.aspectRatio?.trim()
        ? { aspect_ratio: input.aspectRatio.trim() }
        : {}),
      ...(input.resolution?.trim()
        ? { resolution: input.resolution.trim() }
        : {}),
      ...(kind === "video" && input.duration != null
        ? { duration: input.duration }
        : {}),
      ...(kind === "image" && input.n != null ? { n: input.n } : {}),
    },
    {
      timeoutMs: kind === "image" ? GENERATION_TIMEOUT_MS : 90_000,
      label: kind === "image" ? "Image generation" : "Video generation",
    },
  );

  const root = asRecord(payload) ?? {};
  const images = parseImages(root.images);

  return {
    kind,
    model: typeof root.model === "string" ? root.model : "",
    prompt: typeof root.prompt === "string" ? root.prompt : prompt,
    images,
    jobId: typeof root.job_id === "string" ? root.job_id : null,
    status: typeof root.status === "string" ? root.status : null,
    pollingUrl:
      typeof root.polling_url === "string" ? root.polling_url : null,
    id: typeof root.id === "string" ? root.id : null,
  };
}

export function mediaResultUrls(result: MediaGenerateResult): string[] {
  return extractImageUrls(result.images);
}

/** Call deckva_ai `GET /media/video/{job_id}`. */
export async function pollMediaVideoUpstream(
  jobId: string,
): Promise<MediaVideoStatus> {
  const id = jobId.trim();
  if (!id) throw new Error("Missing video job id");

  const payload = await fetchAiGet(`/media/video/${encodeURIComponent(id)}`, {
    timeoutMs: 120_000,
    label: "Video status",
  });
  const root = asRecord(payload) ?? {};
  const urls = [
    ...asStringList(root.urls),
    ...asStringList(root.unsigned_urls),
  ]
    .map((url) =>
      url.startsWith("/media/") ? `${aiBaseUrl()}${url}` : url,
    )
    .filter((url, index, all) => all.indexOf(url) === index);

  return {
    kind: MediaKind.Video,
    jobId: typeof root.job_id === "string" ? root.job_id : id,
    status: typeof root.status === "string" ? root.status : null,
    progress: root.progress ?? null,
    urls,
    unsignedUrls: asStringList(root.unsigned_urls),
    error: root.error ?? null,
  };
}

/** Call deckva_ai `GET /media/models`. */
export async function listMediaModelsUpstream(): Promise<MediaModelsCatalog> {
  const payload = await fetchAiGet("/media/models", {
    timeoutMs: 15_000,
    label: "Media models",
  });
  const root = asRecord(payload) ?? {};
  const defaults = asRecord(root.defaults) ?? {};
  return {
    defaults: {
      image: typeof defaults.image === "string" ? defaults.image : undefined,
      video: typeof defaults.video === "string" ? defaults.video : undefined,
    },
    imageModels: asStringList(root.image_models),
    videoModels: asStringList(root.video_models),
  };
}
