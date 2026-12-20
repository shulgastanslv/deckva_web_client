import { prisma } from "@/lib/prisma";

export async function recordGenerationJob(input: {
  userId: string;
  kind: string;
  status: "RUNNING" | "SUCCESS" | "FAILED";
  modelId?: string | null;
  topic?: string | null;
  canvasId?: string | null;
  durationMs?: number | null;
  error?: string | null;
  tokensIn?: number | null;
  tokensOut?: number | null;
  costUsd?: number | null;
}) {
  try {
    const now = new Date();
    await prisma.generationJob.create({
      data: {
        userId: input.userId,
        kind: input.kind,
        status: input.status,
        modelId: input.modelId ?? null,
        topic: input.topic?.slice(0, 240) ?? null,
        canvasId: input.canvasId ?? null,
        startedAt: now,
        finishedAt: input.status === "RUNNING" ? null : now,
        durationMs: input.durationMs ?? null,
        error: input.error?.slice(0, 500) ?? null,
        tokensIn: input.tokensIn ?? null,
        tokensOut: input.tokensOut ?? null,
        costUsd: input.costUsd ?? null,
      },
    });
  } catch (err) {
    console.error("recordGenerationJob error:", err);
  }
}
