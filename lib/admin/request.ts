import { AdminHttpError } from "@/lib/admin/errors";

const MUTATION_WINDOW_MS = 60_000;
const MUTATION_LIMIT = 80;
const buckets = new Map<string, { count: number; resetAt: number }>();

export function clientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || null;
  return request.headers.get("x-real-ip");
}

export function clientUa(request: Request): string | null {
  return request.headers.get("user-agent");
}

export function assertSameOrigin(request: Request) {
  if (request.method === "GET" || request.method === "HEAD") return;
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "same-site" && fetchSite !== "none") {
    throw new AdminHttpError(403, "CSRF", "Cross-site mutation blocked");
  }
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        throw new AdminHttpError(403, "CSRF", "Origin mismatch");
      }
    } catch (err) {
      if (err instanceof AdminHttpError) throw err;
      throw new AdminHttpError(403, "CSRF", "Invalid origin");
    }
  }
}

export function assertRateLimit(key: string) {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + MUTATION_WINDOW_MS });
    return;
  }
  current.count += 1;
  if (current.count > MUTATION_LIMIT) {
    throw new AdminHttpError(429, "RATE_LIMIT", "Too many admin mutations");
  }
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AdminHttpError(400, "INVALID_JSON", "Request body must be JSON");
  }
}
