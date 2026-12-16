/**
 * Chip answers the user picked become clarifying rules for `/generate`.
 * Model-proposed questions must never be mixed in here.
 */
export function rulesFromAnswers(answers: readonly string[]): string[] {
  return answers
    .map((a) => a.trim())
    .filter(Boolean)
    .slice(0, 12);
}
