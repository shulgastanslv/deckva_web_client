import { NextResponse } from "next/server";

/** HTTP adapter for clarifying answers. UI uses server actions. */

import { analyzeChatTopic } from "@/actions/chat-generate-analyze";
import { requireUserId } from "@/lib/auth/session";
import { analyzeChatTopicSchema } from "@/lib/canvas/generate-from-prompt-schema";
import { getMessages } from "@/lib/messages";

/** Accept clarifying answers and continue analysis or mark the brief ready. */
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

  const parsed = analyzeChatTopicSchema.safeParse({
    ...(typeof body === "object" && body ? body : {}),
    clarifyingAnswer: true,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: messages.errors.generic },
      { status: 400 },
    );
  }
  if (parsed.data.answers.length === 0) {
    return NextResponse.json(
      { success: false, error: messages.errors.generic },
      { status: 400 },
    );
  }

  const result = await analyzeChatTopic(parsed.data);
  return NextResponse.json(result, {
    status: result.success ? 200 : 400,
  });
}
