import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  agentAccessConfigured,
  agentSessionCookieName,
  agentSessionCookieOptions,
  encodeAgentSessionToken,
  ensureAgentUser,
  requestPublicOrigin,
  verifyAgentAccessKey,
} from "@/lib/auth/agent";

/**
 * Agent auth bypass: `/agent?key=AGENT_ACCESS_SECRET`
 * Autocreates the Agent ADMIN user on first visit, sets a NextAuth JWT cookie,
 * then redirects into the studio.
 */
export async function GET(request: NextRequest) {
  if (!agentAccessConfigured()) {
    return NextResponse.json(
      { error: "Agent access is not configured" },
      { status: 503 },
    );
  }

  const key = request.nextUrl.searchParams.get("key");
  if (!verifyAgentAccessKey(key)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const user = await ensureAgentUser();
    const token = await encodeAgentSessionToken(user);
    const origin = requestPublicOrigin(request);
    const response = NextResponse.redirect(new URL("/studio", origin));

    response.cookies.set(
      agentSessionCookieName(request),
      token,
      agentSessionCookieOptions(request),
    );

    return response;
  } catch (err) {
    console.error("agent access error:", err);
    return NextResponse.json(
      { error: "Failed to establish agent session" },
      { status: 500 },
    );
  }
}
