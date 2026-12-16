import { http, httpErrorMessage, isTimeoutError } from "@/lib/api/http";
import { isAxiosError } from "axios";


export function toolsBaseUrl() {
  const raw = process.env.DECKVA_TOOLS_URL?.trim();
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
  return withProtocol.replace(/\/$/, "");
}

function toolsUrl(path: string) {
  return `${toolsBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

async function throwUpstream(error: unknown, label: string): Promise<never> {
  if (isTimeoutError(error)) {
    throw new Error(`${label} timed out`);
  }
  if (isAxiosError(error)) {
    if (!error.response) {
      throw new Error("Couldn't reach the Deckva Tools server");
    }
    const data = error.response.data;
    const detail =
      data && typeof data === "object" && "detail" in data
        ? (data as { detail?: unknown }).detail
        : null;
    if (typeof detail === "string" && detail.trim()) {
      throw new Error(detail.trim());
    }
    throw new Error(`${label} (${error.response.status})`);
  }
  throw new Error(await httpErrorMessage(error, label));
}

export function dataUrlToBlob(dataUrl: string): {
  blob: Blob;
  filename: string;
  mime: string;
} {
  const match = /^data:([^;]+);base64,(.+)$/i.exec(dataUrl.trim());
  if (!match?.[1] || !match[2]) {
    throw new Error("Invalid image data");
  }
  const mime = match[1].toLowerCase();
  if (!mime.startsWith("image/")) {
    throw new Error("Invalid image data");
  }
  const bytes = Uint8Array.from(Buffer.from(match[2], "base64"));
  const ext = mime.includes("jpeg") || mime.includes("jpg") ? "jpg" : "png";
  return {
    blob: new Blob([bytes], { type: mime }),
    filename: `image.${ext}`,
    mime,
  };
}

function binaryToDataUrl(
  data: ArrayBuffer | Buffer | Uint8Array,
  mime = "image/png",
) {
  const b64 = Buffer.from(
    data instanceof ArrayBuffer ? new Uint8Array(data) : data,
  ).toString("base64");
  return `data:${mime};base64,${b64}`;
}

export async function postToolsImage(
  path: string,
  dataUrl: string,
  fields?: Record<string, string>,
  options?: { timeoutMs?: number; label?: string },
): Promise<string> {
  const timeoutMs = options?.timeoutMs ?? 180_000;
  const label = options?.label ?? "Tools request";
  const { blob, filename } = dataUrlToBlob(dataUrl);
  const form = new FormData();
  form.append("file", blob, filename);
  if (fields) {
    for (const [key, value] of Object.entries(fields)) {
      form.append(key, value);
    }
  }

  try {
    const { data, headers } = await http.post<ArrayBuffer | Buffer>(
      toolsUrl(path),
      form,
      {
        timeout: timeoutMs,
        responseType: "arraybuffer",
      },
    );
    const byteLength =
      data instanceof ArrayBuffer
        ? data.byteLength
        : Buffer.isBuffer(data)
          ? data.byteLength
          : 0;
    if (!data || byteLength === 0) {
      throw new Error(`${label} returned an empty response`);
    }
    const contentType =
      typeof headers["content-type"] === "string"
        ? headers["content-type"].split(";")[0]?.trim()
        : "image/png";
    return binaryToDataUrl(data, contentType || "image/png");
  } catch (error) {
    return throwUpstream(error, label);
  }
}

export async function postToolsJson<T>(
  path: string,
  dataUrl: string,
  fields?: Record<string, string>,
  options?: { timeoutMs?: number; label?: string },
): Promise<T> {
  const timeoutMs = options?.timeoutMs ?? 180_000;
  const label = options?.label ?? "Tools request";
  const { blob, filename } = dataUrlToBlob(dataUrl);
  const form = new FormData();
  form.append("file", blob, filename);
  if (fields) {
    for (const [key, value] of Object.entries(fields)) {
      form.append(key, value);
    }
  }

  try {
    const { data } = await http.post<T>(toolsUrl(path), form, {
      timeout: timeoutMs,
    });
    if (!data || typeof data !== "object") {
      throw new Error(`${label} returned an empty response`);
    }
    return data;
  } catch (error) {
    return throwUpstream(error, label);
  }
}
