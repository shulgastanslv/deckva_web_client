import { NextResponse } from "next/server";

/** HTTP adapter for the analyze pipeline. UI uses server actions. */

import { analyzeChatTopic } from "@/actions/chat-generate-analyze";
import { requireUserId } from "@/lib/auth/session";
import { analyzeChatTopicSchema } from "@/lib/canvas/generate-from-prompt-schema";
import { getMessages } from "@/lib/messages";

/** Same analyze pipeline; returns the generated questions for the brief. */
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

  const parsed = analyzeChatTopicSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: messages.errors.generic },
      { status: 400 },
    );
  }

  const result = await analyzeChatTopic(parsed.data);
  if (!result.success) {
    return NextResponse.json(result, { status: 400 });
  }
  return NextResponse.json({
    success: true,
    questions: result.questions,
    suggestions: result.suggestions,
    field: result.field,
    readyToGenerate: result.readyToGenerate,
    message: result.message,
  });
}
