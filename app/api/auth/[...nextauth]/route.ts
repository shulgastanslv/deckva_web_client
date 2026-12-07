import { NextRequest, NextResponse } from "next/server";
import NextAuth from "next-auth";

import { ALTCHA_COOKIE } from "@/lib/auth/altcha";
import { runWithAltchaPass } from "@/lib/auth/altcha-context";
import { authOptions } from "./auth-options";

const handler = NextAuth(authOptions);

export const dynamic = "force-dynamic";

type CachedAuthResponse = {
  status: number;
  statusText: string;
  headers: [string, string][];
  body: Uint8Array;
};

type RouteContext = { params: Promise<{ nextauth: string[] }> };

const callbackInflight = new Map<string, Promise<CachedAuthResponse>>();

function isPrefetch(req: NextRequest) {
  const purpose = `${req.headers.get("purpose") ?? ""} ${req.headers.get("sec-purpose") ?? ""}`.toLowerCase();
  if (purpose.includes("prefetch")) return true;
  if (req.headers.get("next-router-prefetch")) return true;
  if (req.headers.get("x-middleware-prefetch")) return true;
  return false;
}

async function cacheResponse(res: Response): Promise<CachedAuthResponse> {
  const headers: [string, string][] = [];
  res.headers.forEach((value, key) => {
    if (key.toLowerCase() === "set-cookie") return;
    headers.push([key, value]);
  });
  const setCookies =
    typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  for (const cookie of setCookies) headers.push(["set-cookie", cookie]);
  return {
    status: res.status,
    statusText: res.statusText,
    headers,
    body: new Uint8Array(await res.arrayBuffer()),
  };
}

function replay(cached: CachedAuthResponse) {
  const headers = new Headers();
  for (const [key, value] of cached.headers) headers.append(key, value);
  return new Response(cached.body.byteLength ? cached.body : null, {
    status: cached.status,
    statusText: cached.statusText,
    headers,
  });
}

function dispatch(req: NextRequest, ctx: RouteContext) {
  const pass = req.cookies.get(ALTCHA_COOKIE)?.value;
  return runWithAltchaPass(pass, () => handler(req, ctx));
}

export async function GET(req: NextRequest, ctx: RouteContext) {
  if (isPrefetch(req)) return new NextResponse(null, { status: 204 });

  const code = req.nextUrl.searchParams.get("code");
  if (!req.nextUrl.pathname.includes("/callback/") || !code) {
    return dispatch(req, ctx);
  }

  let pending = callbackInflight.get(code);
  if (!pending) {
    pending = dispatch(req, ctx).then(cacheResponse);
    callbackInflight.set(code, pending);
    void pending.finally(() => {
      setTimeout(() => {
        if (callbackInflight.get(code) === pending) callbackInflight.delete(code);
      }, 30_000);
    });
  }

  try {
    return replay(await pending);
  } catch (error) {
    if (callbackInflight.get(code) === pending) callbackInflight.delete(code);
    throw error;
  }
}

export function POST(req: NextRequest, ctx: RouteContext) {
  return dispatch(req, ctx);
}
