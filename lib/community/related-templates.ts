export type RelatedTemplateSeed = {
  title?: string | null;
  category?: string | null;
  slideCount?: number | null;
  aspectRatio?: string | null;
  publishedAt?: string | null;
};

export type RelatedTemplateCandidate = {
  id: string;
  title: string | null;
  category: string | null;
  slideCount: number;
  aspectRatio: string;
  publishedAt: string | null;
  likeCount: number;
};

/** Split a title into lowercase tokens (≥2 chars) for overlap scoring. */
export function titleTokens(title: string | null | undefined): Set<string> {
  const value = (title ?? "").normalize("NFKC").toLowerCase();
  if (!value.trim()) return new Set();
  return new Set(
    value
      .split(/[^\p{L}\p{N}]+/u)
      .map((part) => part.trim())
      .filter((part) => part.length >= 2),
  );
}

function stableJitter(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 1000) / 1000;
}

/**
 * Rank community templates for the preview “suggested” rail.
 * Same category helps, but is never required — slides / title / date / likes mix in.
 */
export function scoreRelatedTemplate(
  candidate: RelatedTemplateCandidate,
  seed: RelatedTemplateSeed,
  nowMs = Date.now(),
): number {
  let score = 0;

  if (
    seed.category &&
    candidate.category &&
    seed.category === candidate.category
  ) {
    score += 40;
  }

  if (
    typeof seed.slideCount === "number" &&
    Number.isFinite(seed.slideCount) &&
    seed.slideCount > 0
  ) {
    const diff = Math.abs(candidate.slideCount - seed.slideCount);
    score += Math.max(0, 28 - diff * 5);
  }

  if (seed.aspectRatio && candidate.aspectRatio === seed.aspectRatio) {
    score += 22;
  }

  const seedSet = titleTokens(seed.title);
  const candSet = titleTokens(candidate.title);
  if (seedSet.size > 0 && candSet.size > 0) {
    let overlap = 0;
    for (const token of seedSet) {
      if (candSet.has(token)) overlap += 1;
    }
    score += Math.min(32, overlap * 10);
  }

  if (candidate.publishedAt) {
    const published = new Date(candidate.publishedAt).getTime();
    if (Number.isFinite(published)) {
      const ageDays = Math.max(0, (nowMs - published) / 86_400_000);
      score += Math.max(0, 16 - ageDays / 10);
    }
  }

  if (seed.publishedAt && candidate.publishedAt) {
    const seedTime = new Date(seed.publishedAt).getTime();
    const candTime = new Date(candidate.publishedAt).getTime();
    if (Number.isFinite(seedTime) && Number.isFinite(candTime)) {
      const gapDays = Math.abs(seedTime - candTime) / 86_400_000;
      score += Math.max(0, 12 - gapDays / 14);
    }
  }

  score += Math.min(14, Math.log2(1 + Math.max(0, candidate.likeCount)) * 3);
  // Stable mix so ties don’t always pick the same order.
  score += stableJitter(candidate.id) * 4;

  return score;
}

export function rankRelatedTemplates<T extends RelatedTemplateCandidate>(
  candidates: T[],
  seed: RelatedTemplateSeed,
  take: number,
  nowMs = Date.now(),
): T[] {
  const limit = Math.max(0, Math.round(take));
  if (limit === 0 || candidates.length === 0) return [];

  return [...candidates]
    .map((item) => ({
      item,
      score: scoreRelatedTemplate(item, seed, nowMs),
    }))
    .sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id))
    .slice(0, limit)
    .map((entry) => entry.item);
}
