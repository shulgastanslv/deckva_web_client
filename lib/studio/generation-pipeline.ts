import type { AgentFormat } from "@/lib/ai/formats";

/** Keep generate/analyze payloads inside schema limits. */
export function clipPipelineTopic(value: string) {
  return value.trim().slice(0, 2000);
}

export function clipPipelineAnswer(value: string) {
  return value.trim().slice(0, 240);
}

export function clipPipelineStyleName(
  value: string | null | undefined,
): string | null {
  const next = value?.trim().slice(0, 80) ?? "";
  return next || null;
}

export function clipPipelineSlidesCount(value: unknown, fallback = 6) {
  const raw = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(raw)) return fallback;
  return Math.min(20, Math.max(1, Math.round(raw)));
}

/** Coerce generation/analyze payloads before zod so empty style and long topics still parse. */
export function sanitizePipelineFields(input: object): Record<string, unknown> {
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    next[key] = value;
  }
  if (typeof next.topic === "string") {
    next.topic = clipPipelineTopic(next.topic);
  }
  if (typeof next.title === "string") {
    next.title = next.title.trim().slice(0, 120);
  }
  if (typeof next.styleName === "string") {
    next.styleName = clipPipelineStyleName(next.styleName);
  }
  if (typeof next.userContent === "string") {
    next.userContent = clipPipelineTopic(next.userContent) || undefined;
  }
  if (typeof next.prompt === "string") {
    next.prompt = clipPipelineTopic(next.prompt);
  }
  if ("slidesCount" in next && next.slidesCount != null) {
    next.slidesCount = clipPipelineSlidesCount(next.slidesCount);
  }
  return next;
}

/** Generate idempotency stamp. Follow-ups share a topic, so answers must be part of the key. */
export function generateRequestStamp(
  topic: string,
  replaceLastGeneration: boolean,
  answers: readonly string[],
) {
  const revise = answers
    .map((answer) => answer.trim())
    .filter(Boolean)
    .join("|");
  return `${clipPipelineTopic(topic)}:${replaceLastGeneration ? "r" : "n"}:${revise}`;
}

/** Switching the format is a new request, even if the brief didn't change. */
export function pipelineRequestId(sessionId: string, format: AgentFormat, stamp: string) {
  const raw = `${sessionId}|${format}|${stamp}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${sessionId.slice(0, 36)}:${(hash >>> 0).toString(16)}`;
}
