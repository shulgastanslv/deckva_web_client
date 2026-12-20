/** Keep generate/analyze payloads inside schema limits. */
export function clipPipelineTopic(value: string) {
  return value.trim().slice(0, 2000);
}

export function clipPipelineAnswer(value: string) {
  return value.trim().slice(0, 240);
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

/** Stable short idempotency key; schema max is 80. */
export function pipelineRequestId(sessionId: string, stamp: string) {
  const raw = `${sessionId}|${stamp}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${sessionId.slice(0, 36)}:${(hash >>> 0).toString(16)}`;
}
