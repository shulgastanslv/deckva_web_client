import { NextResponse } from "next/server";

import { createAltchaChallenge, verifyAltchaPayload } from "@/lib/auth/altcha";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await createAltchaChallenge(), {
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
  return NextResponse.json({ ok: true });
}
