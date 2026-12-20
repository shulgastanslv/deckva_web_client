import { NextResponse } from "next/server";

import { aiBaseUrl } from "@/lib/ai/client";
import { getUserId } from "@/lib/auth/session";

const MAX_BYTES = 40_000_000;

function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host === "localhost" || host === "127.0.0.1" || host === "::1") return true;
  if (/^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) {
    return true;
  }
  return false;
}

function resolveSource(raw: string): URL | null {
  const value = raw.trim();
  if (!value) return null;
  try {
    if (value.startsWith("/media/file/")) {
      return new URL(value, `${aiBaseUrl()}/`);
    }
    return new URL(value);
  } catch {
    return null;
  }
}

function allowed(url: URL): boolean {
  const ai = new URL(aiBaseUrl());
  if (url.origin === ai.origin && url.pathname.startsWith("/media/file/")) {
    return true;
  }
  if (url.protocol !== "https:") return false;
  if (isPrivateHost(url.hostname)) return false;
  return true;
}

export async function GET(request: Request) {
  const userId = await getUserId();
  if (!userId) return new NextResponse(null, { status: 401 });

  const src = new URL(request.url).searchParams.get("src") ?? "";
  const target = resolveSource(src);
  if (!target || !allowed(target)) {
    return new NextResponse(null, { status: 400 });
  }

  try {
    const upstream = await fetch(target, {
      redirect: "follow",
      signal: AbortSignal.timeout(60_000),
    });
    if (!upstream.ok || !upstream.body) {
      return new NextResponse(null, { status: 502 });
    }
    const length = Number(upstream.headers.get("content-length") ?? "0");
    if (length > MAX_BYTES) {
      return new NextResponse(null, { status: 413 });
    }
    const bytes = Buffer.from(await upstream.arrayBuffer());
    if (bytes.length === 0 || bytes.length > MAX_BYTES) {
      return new NextResponse(null, { status: 413 });
    }
    const mime = (upstream.headers.get("content-type") ?? "video/mp4")
      .split(";")[0]
      ?.trim() || "video/mp4";
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": mime.startsWith("video/") ? mime : "video/mp4",
        "Cache-Control": "private, max-age=120",
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
