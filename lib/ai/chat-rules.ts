/**
 * Brief answers for `/analyze` and `/generate`.
 * Prefer `field=value` when the server gave a field id — server owns parsing.
 */

export function formatBriefAnswer(
  field: string | null | undefined,
  label: string,
): string {
  const value = label.trim();
  if (!value) return "";
  const key = field?.trim();
  if (key) return `${key}=${value}`;
  return value;
}

/** Normalize user chip answers for the AI brief (max 12). */
export function normalizeBriefAnswers(answers: readonly string[]): string[] {
  return answers
    .map((a) => a.trim())
    .filter(Boolean)
    .slice(0, 12);
}

/** @deprecated Use normalizeBriefAnswers — kept for existing imports/tests. */
export function rulesFromAnswers(answers: readonly string[]): string[] {
  return normalizeBriefAnswers(answers);
}
