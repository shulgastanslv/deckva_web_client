import { http, httpErrorMessage, isTimeoutError } from "@/lib/api/http";
import { isAxiosError } from "axios";

const DEFAULT_AI_URL = "http://127.0.0.1:8000";

export function aiBaseUrl() {
  const raw = process.env.DECKVA_AI_URL?.trim() || DEFAULT_AI_URL;
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
  return withProtocol.replace(/\/$/, "");
}

function aiUrl(path: string) {
  return `${aiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

function upstreamErrorMessage(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const root = data as Record<string, unknown>;
  const envelope =
    root.error && typeof root.error === "object" && !Array.isArray(root.error)
      ? (root.error as Record<string, unknown>)
      : null;
  if (envelope) {
    if (typeof envelope.message === "string" && envelope.message.trim()) {
      return envelope.message.trim();
    }
    if (typeof envelope.code === "string" && envelope.code.trim()) {
      return envelope.code.trim();
    }
  }
  if (typeof root.detail === "string" && root.detail.trim()) {
    return root.detail.trim();
  }
  if (typeof root.message === "string" && root.message.trim()) {
    return root.message.trim();
  }
  return null;
}

async function throwUpstream(error: unknown, label: string): Promise<never> {
  if (isTimeoutError(error)) {
    throw new Error(`${label} timed out`);
  }
  if (isAxiosError(error)) {
    if (!error.response) {
      throw new Error("Couldn't reach the Deckva AI server");
    }
    const message = upstreamErrorMessage(error.response.data);
    if (message) throw new Error(message);
    throw new Error(`${label} (${error.response.status})`);
  }
  throw new Error(await httpErrorMessage(error, label));
}

export async function fetchAiJson(
  path: string,
  body: Record<string, unknown>,
  options?: { timeoutMs?: number; label?: string },
): Promise<unknown> {
  const timeoutMs = options?.timeoutMs ?? 120_000;
  const label = options?.label ?? "AI request";

  try {
    const { data } = await http.post(aiUrl(path), body, {
      timeout: timeoutMs,
      headers: { "Content-Type": "application/json" },
    });
    if (!data || typeof data !== "object") {
      throw new Error(`${label} returned an empty response`);
    }
    return data;
  } catch (error) {
    return throwUpstream(error, label);
  }
}

export async function fetchAiGet(
  path: string,
  options?: {
    timeoutMs?: number;
    label?: string;
    params?: Record<string, string | number>;
  },
): Promise<unknown> {
  const timeoutMs = options?.timeoutMs ?? 30_000;
  const label = options?.label ?? "AI request";

  try {
    const { data } = await http.get(aiUrl(path), {
      timeout: timeoutMs,
      params: options?.params,
    });
    if (!data || typeof data !== "object") {
      throw new Error(`${label} returned an empty response`);
    }
    return data;
  } catch (error) {
    return throwUpstream(error, label);
  }
}
