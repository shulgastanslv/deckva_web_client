import { http, httpErrorMessage, isTimeoutError } from "@/lib/api/http";
import {
  AiUpstreamError,
  parseUpstreamErrorDetail,
} from "@/lib/ai/upstream-error";
import { isAxiosError } from "axios";

const DEFAULT_AI_URL = "http://127.0.0.1:9000";

export function aiBaseUrl() {
  return (process.env.DECKVA_AI_URL?.trim() || DEFAULT_AI_URL).replace(/\/$/, "");
}

export function upstreamErrorMessage(
  payload: unknown,
  status: number,
  fallback: string,
): string {
  const detail = parseUpstreamErrorDetail(payload);
  if (detail?.message) return detail.message;
  if (status === 402) return "Daily generation limit reached";
  return `${fallback} (${status})`;
}

function aiUrl(path: string) {
  return `${aiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

async function throwUpstream(
  error: unknown,
  label: string,
): Promise<never> {
  if (error instanceof AiUpstreamError) {
    throw error;
  }
  if (error instanceof Error && error.message.includes("returned an empty response")) {
    throw error;
  }
  if (isTimeoutError(error)) {
    throw new Error(`${label} timed out`);
  }
  if (isAxiosError(error)) {
    if (!error.response) {
      throw new Error("Couldn't reach the Deckva AI server");
    }
    const parsed = parseUpstreamErrorDetail(error.response.data);
    const message =
      parsed?.message ||
      upstreamErrorMessage(error.response.data, error.response.status, label);
    if (parsed) {
      throw new AiUpstreamError({ ...parsed, message }, error.response.status);
    }
    throw new Error(message);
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
  options?: { timeoutMs?: number; label?: string; params?: Record<string, string | number> },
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
