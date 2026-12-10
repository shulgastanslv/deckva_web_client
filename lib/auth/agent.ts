import { createHash, timingSafeEqual } from "crypto";
import { encode } from "next-auth/jwt";
import type { NextRequest } from "next/server";

import { appBaseUrl } from "@/lib/app-url";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@/lib/roles";

export const AGENT_NAME = "Agent";

/** Same lifetime as NextAuth `session.maxAge` in auth-options. */
export const AGENT_SESSION_MAX_AGE_SEC = 30 * 24 * 60 * 60;

/** Fixed inbox for the platform Agent service account. */
export function agentEmail(): string {
  return (process.env.AGENT_EMAIL?.trim() || "agent@deckva.local").toLowerCase();
}

function authSecret(): string | null {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET;
  return secret?.trim() ? secret : null;
}

/**
 * Public origin for redirects behind reverse proxies.
 * Prefers X-Forwarded-* / Forwarded over `request.url` (often localhost).
 */
export function requestPublicOrigin(request: NextRequest): string {
  const forwarded = request.headers.get("forwarded");
  const host =
    firstHeaderValue(request.headers.get("x-forwarded-host")) ??
    parseForwardedField(forwarded, "host") ??
    request.headers.get("host");
  const proto =
    firstHeaderValue(request.headers.get("x-forwarded-proto")) ??
    parseForwardedField(forwarded, "proto");

  if (host && !isLocalHost(host)) {
    return `${proto ?? "https"}://${host}`;
  }

  const configured = appBaseUrl();
  if (!isLocalOrigin(configured)) return configured;

  if (host) return `${proto ?? "http"}://${host}`;
  return configured;
}

function firstHeaderValue(value: string | null): string | null {
  if (!value) return null;
  const part = value.split(",")[0]?.trim();
  return part || null;
}

function parseForwardedField(
  forwarded: string | null,
  field: "host" | "proto",
): string | null {
  if (!forwarded) return null;
  const match = new RegExp(`(?:^|[;\\s])${field}=([^;,\\s]+)`, "i").exec(
    forwarded,
  );
  return match?.[1]?.replace(/^"|"$/g, "") ?? null;
}

function isLocalHost(host: string): boolean {
  const h = host.toLowerCase();
  return h.startsWith("localhost") || h.startsWith("127.0.0.1");
}

function isLocalOrigin(origin: string): boolean {
  return origin.includes("localhost") || origin.includes("127.0.0.1");
}

function useSecureSessionCookie(request?: NextRequest): boolean {
  if (request) {
    return requestPublicOrigin(request).startsWith("https://");
  }
  return (
    process.env.NEXTAUTH_URL?.startsWith("https://") ?? !!process.env.VERCEL
  );
}

export function agentSessionCookieName(request?: NextRequest): string {
  return useSecureSessionCookie(request)
    ? "__Secure-next-auth.session-token"
    : "next-auth.session-token";
}

export function agentAccessConfigured(): boolean {
  return Boolean(process.env.AGENT_ACCESS_SECRET?.trim() && authSecret());
}

/**
 * Constant-time compare of the query `key` against `AGENT_ACCESS_SECRET`.
 * Length mismatch is hashed first so short secrets don't early-exit obviously.
 */
export function verifyAgentAccessKey(key: string | null | undefined): boolean {
  const expected = process.env.AGENT_ACCESS_SECRET?.trim();
  if (!expected || typeof key !== "string" || key.length === 0) return false;

  const left = createHash("sha256").update(key).digest();
  const right = createHash("sha256").update(expected).digest();
  return timingSafeEqual(left, right);
}

/**
 * Ensure the Agent user exists with full platform rights.
 * Empty of product data; ready for studio/admin once a session cookie is set.
 */
export async function ensureAgentUser() {
  const email = agentEmail();
  const now = new Date();
  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    if (existing.bannedAt) {
      throw new Error("Agent account is banned");
    }

    return prisma.user.update({
      where: { id: existing.id },
      data: {
        name: existing.name?.trim() ? existing.name : AGENT_NAME,
        role: UserRole.ADMIN,
        unlimitedGenerations: true,
        lastSignedInAt: now,
        onboardingCompletedAt: existing.onboardingCompletedAt ?? now,
      },
    });
  }

  try {
    return await prisma.user.create({
      data: {
        email,
        name: AGENT_NAME,
        role: UserRole.ADMIN,
        unlimitedGenerations: true,
        lastSignedInAt: now,
        onboardingCompletedAt: now,
      },
    });
  } catch (err) {
    const raced = await prisma.user.findUnique({
      where: { email },
    });
    if (!raced) throw err;
    if (raced.bannedAt) throw new Error("Agent account is banned");
    return prisma.user.update({
      where: { id: raced.id },
      data: {
        name: raced.name?.trim() ? raced.name : AGENT_NAME,
        role: UserRole.ADMIN,
        unlimitedGenerations: true,
        lastSignedInAt: now,
        onboardingCompletedAt: raced.onboardingCompletedAt ?? now,
      },
    });
  }
}

export async function encodeAgentSessionToken(user: {
  id: string;
  email: string;
  name: string | null;
}): Promise<string> {
  const secret = authSecret();
  if (!secret) {
    throw new Error("NEXTAUTH_SECRET (or AUTH_SECRET) is not configured");
  }

  return encode({
    secret,
    maxAge: AGENT_SESSION_MAX_AGE_SEC,
    token: {
      id: user.id,
      sub: user.id,
      email: user.email,
      name: user.name,
      picture: null,
      image: null,
      role: UserRole.ADMIN,
      banned: false,
    },
  });
}

export function agentSessionCookieOptions(request?: NextRequest) {
  const secure = useSecureSessionCookie(request);
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure,
    maxAge: AGENT_SESSION_MAX_AGE_SEC,
  };
}
