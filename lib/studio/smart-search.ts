import type { Prisma } from "@/lib/generated/prisma/client";

/** Format words → studio aspect ratio. */
export const ASPECT_SEARCH_SYNONYMS: Record<string, string> = {
  "1:1": "1:1",
  square: "1:1",
  квадрат: "1:1",
  квадратны: "1:1",
  "4:5": "4:5",
  portrait: "4:5",
  портрет: "4:5",
  "9:16": "9:16",
  story: "9:16",
  stories: "9:16",
  сторис: "9:16",
  "16:9": "16:9",
  wide: "16:9",
  landscape: "16:9",
  широкий: "16:9",
};

export type LengthSearchBucket = "short" | "medium" | "long";

const LENGTH_SEARCH_SYNONYMS: Record<string, LengthSearchBucket> = {
  short: "short",
  короткий: "short",
  короткие: "short",
  medium: "medium",
  средний: "medium",
  средние: "medium",
  long: "long",
  длинный: "long",
  длинные: "long",
};

export function tokenizeSearchQuery(raw: string): string[] {
  return raw
    .trim()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

export function aspectForSearchToken(token: string): string | undefined {
  return ASPECT_SEARCH_SYNONYMS[token.toLowerCase()];
}

export function lengthForSearchToken(
  token: string,
): LengthSearchBucket | undefined {
  return LENGTH_SEARCH_SYNONYMS[token.toLowerCase()];
}

export function matchesLengthBucket(
  slideCount: number,
  bucket: LengthSearchBucket,
): boolean {
  if (bucket === "short") return slideCount >= 1 && slideCount <= 5;
  if (bucket === "medium") return slideCount >= 6 && slideCount <= 10;
  return slideCount >= 11;
}

/**
 * Every token must hit at least one text field, the aspect ratio
 * (incl. synonyms), or a length bucket when slideCount is provided.
 */
export function matchesSmartSearch(
  query: string,
  fields: {
    texts?: Array<string | null | undefined>;
    aspectRatio?: string | null;
    slideCount?: number | null;
  },
): boolean {
  const tokens = tokenizeSearchQuery(query);
  if (tokens.length === 0) return true;

  const haystacks = (fields.texts ?? [])
    .map((value) => (value ?? "").trim().toLowerCase())
    .filter(Boolean);
  const aspect = (fields.aspectRatio ?? "").trim();
  const slides =
    typeof fields.slideCount === "number" && Number.isFinite(fields.slideCount)
      ? fields.slideCount
      : null;

  return tokens.every((token) => {
    const lower = token.toLowerCase();
    const mappedAspect = aspectForSearchToken(token);
    if (mappedAspect && aspect === mappedAspect) return true;
    if (aspect && aspect.toLowerCase().includes(lower)) return true;

    const lengthBucket = lengthForSearchToken(token);
    if (lengthBucket != null && slides != null) {
      if (matchesLengthBucket(slides, lengthBucket)) return true;
    }

    return haystacks.some((hay) => hay.includes(lower));
  });
}

export function matchesProjectSmartSearch(
  query: string,
  project: {
    title?: string | null;
    authorName?: string | null;
    aspectRatio?: string | null;
    slideCount?: number | null;
    isPublic?: boolean;
  },
  untitled = "",
): boolean {
  return matchesSmartSearch(query, {
    texts: [
      project.title || untitled,
      project.authorName,
      project.isPublic ? "public" : null,
      project.isPublic ? "публичный" : null,
      project.isPublic ? "community" : null,
    ],
    aspectRatio: project.aspectRatio,
    slideCount: project.slideCount,
  });
}

export function matchesCommunitySmartSearch(
  query: string,
  item: {
    title?: string | null;
    authorName?: string | null;
    category?: string | null;
    aspectRatio?: string | null;
    slideCount?: number | null;
  },
  untitled = "",
): boolean {
  return matchesSmartSearch(query, {
    texts: [item.title || untitled, item.authorName, item.category],
    aspectRatio: item.aspectRatio,
    slideCount: item.slideCount,
  });
}

/** Prisma where for community list search (server). */
export function communitySmartSearchWhere(
  raw: string,
): Prisma.ProjectWhereInput {
  const tokens = tokenizeSearchQuery(raw);
  if (tokens.length === 0) return {};

  const tokenClauses: Prisma.ProjectWhereInput[] = tokens.map((token) => {
    const aspect = aspectForSearchToken(token);
    const or: Prisma.ProjectWhereInput[] = [
      { title: { contains: token, mode: "insensitive" } },
      { communityCategory: { contains: token, mode: "insensitive" } },
      { communityDescription: { contains: token, mode: "insensitive" } },
      { user: { name: { contains: token, mode: "insensitive" } } },
    ];
    if (aspect) or.push({ aspectRatio: aspect });
    return { OR: or };
  });

  if (tokenClauses.length === 1) return tokenClauses[0] ?? {};
  return { AND: tokenClauses };
}
