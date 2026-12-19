import { NextResponse } from "next/server";

/** HTTP adapter for the same pipeline as the `generateChatCarousel` server action. UI uses the action. */

import { generateChatCarousel } from "@/actions/chat-generate-carousel";
import { requireUserId } from "@/lib/auth/session";
import { generateChatCarouselSchema } from "@/lib/canvas/generate-from-prompt-schema";
import { getMessages } from "@/lib/messages";

export async function POST(request: Request) {
  const messages = await getMessages();
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json(
      { success: false, error: messages.errors.signIn },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: messages.errors.generic },
      { status: 400 },
    );
  }

  const parsed = generateChatCarouselSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: messages.errors.generic },
      { status: 400 },
    );
  }

  const result = await generateChatCarousel(parsed.data);
  return NextResponse.json(result, {
    status: result.success ? 200 : 400,
  });
}
