import { NextResponse } from "next/server";
import {
  ALTCHA_COOKIE,
  createAltchaChallenge,
  issueAltchaPass,
  verifyAltchaPayload,
} from "@/lib/auth/altcha";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const challenge = await createAltchaChallenge();
    return NextResponse.json(challenge, {
      headers: { "cache-control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  let payload = "";
  try {
    const body = (await request.json()) as { payload?: unknown };
    payload = typeof body.payload === "string" ? body.payload : "";
  } catch {
    payload = "";
  }
  if (!(await verifyAltchaPayload(payload))) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ALTCHA_COOKIE, issueAltchaPass(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 10 * 60,
  });
  return response;
}
