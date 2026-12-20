import { stripSkeletonFrames } from "@/lib/infinity/build-skeleton-document";
import {
  emptyInfinityDocument,
  type InfinityDocument,
} from "@/lib/infinity/types";
import { stripSelectedObjectHint } from "@/lib/infinity/selected-object";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";

import type { ChatMessageDto } from "@/actions/chat";

export type { ActionResult } from "@/lib/action-result";

export function toMessageDto(row: {
  id: string;
  role: string;
  content: string;
  meta: unknown;
  createdAt: Date;
}): ChatMessageDto {
  return {
    id: row.id,
    role: row.role,
    content: row.content,
    meta: row.meta,
    createdAt: row.createdAt.toISOString(),
  };
}

export function pipelineParseError(
  issues: { path: PropertyKey[] }[],
  messages: { errors: { topicRequired: string; generic: string } },
) {
  const topicIssue = issues.some(
    (issue) => issue.path[0] === "topic" || issue.path[0] === "prompt",
  );
  return topicIssue ? messages.errors.topicRequired : messages.errors.generic;
}

/** Use the first real user prompt in the session when the client lost the topic. */
export async function recoverSessionTopic(
  sessionId: string,
  topic: string,
): Promise<string> {
  const trimmed = stripSelectedObjectHint(topic).slice(0, 2000);
  if (trimmed.length >= 2) return trimmed;

  const rows = await prisma.canvasChatMessage.findMany({
    where: { sessionId, role: "user" },
    orderBy: { createdAt: "asc" },
    take: 24,
    select: { content: true, meta: true },
  });
  for (const row of rows) {
    const meta =
      row.meta && typeof row.meta === "object" && !Array.isArray(row.meta)
        ? (row.meta as { kind?: string })
        : null;
    if (meta?.kind === "clarifying_answer") continue;
    const content = stripSelectedObjectHint(row.content).slice(0, 2000);
    if (content.length >= 2) return content;
  }
  return trimmed;
}

export async function clearSkeletonCanvas(params: {
  canvasId: string;
  userId: string;
  existing: InfinityDocument;
}): Promise<void> {
  const cleaned = stripSkeletonFrames(params.existing);
  const next =
    cleaned.objects.length === 0 ? emptyInfinityDocument() : cleaned;
  await prisma.canvas.updateMany({
    where: { id: params.canvasId, userId: params.userId },
    data: {
      canvasJSON: next as unknown as Prisma.InputJsonValue,
    },
  });
}
