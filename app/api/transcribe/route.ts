import { NextResponse } from "next/server";

import { getUserId } from "@/lib/auth/session";
import { UrlParam } from "@/lib/keys";
import { transcribeLocal } from "@/lib/voice/whisper";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const LANGUAGES = new Set(["english", "russian"]);
const MIN_BYTES = 16000 * 0.3 * 4;
const MAX_BYTES = 16000 * 60 * 4;

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const requested = new URL(request.url).searchParams.get(UrlParam.lang);
  const language = requested && LANGUAGES.has(requested) ? requested : "russian";
  const buffer = await request.arrayBuffer();
  if (
    buffer.byteLength < MIN_BYTES ||
    buffer.byteLength > MAX_BYTES ||
    buffer.byteLength % 4 !== 0
  ) {
    return NextResponse.json({ error: "bad audio" }, { status: 400 });
  }

  try {
    const audio = new Float32Array(buffer);
    const output = await transcribeLocal(audio, language);
    const text = (
      Array.isArray(output)
        ? output.map((item) => item.text).join(" ")
        : output.text
    ).trim();
    return NextResponse.json({ text });
  } catch (error) {
    console.error("transcribe", error);
    return NextResponse.json({ error: "transcribe failed" }, { status: 500 });
  }
}
