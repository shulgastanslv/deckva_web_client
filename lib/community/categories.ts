/** Fixed community categories for publish + browse filters (Threads / Instagram). */
export const COMMUNITY_CATEGORIES = [
  "Business",
  "Startup",
  "Marketing",
  "Sales",
  "Product",
  "SaaS",
  "Tech",
  "AI",
  "Design",
  "Creative",
  "Branding",
  "Content",
  "Copywriting",
  "Social media",
  "Threads",
  "Instagram",
  "Personal brand",
  "Creator",
  "Education",
  "How-to",
  "Career",
  "Freelance",
  "Finance",
  "Investing",
  "Health",
  "Fitness",
  "Lifestyle",
  "Personal",
  "Travel",
  "Food",
  "Fashion",
  "Beauty",
  "Parenting",
  "Productivity",
  "Mindset",
  "News",
  "Events",
  "Community",
  "Other",
] as const;

export type CommunityCategory = (typeof COMMUNITY_CATEGORIES)[number];

export function isCommunityCategory(value: string): value is CommunityCategory {
  return (COMMUNITY_CATEGORIES as readonly string[]).includes(value);
}

export type CommunitySortId =
  | "newest"
  | "updated"
  | "oldest"
  | "alphabetical"
  | "likes";

export const COMMUNITY_SORT_OPTIONS: Array<{
  id: CommunitySortId;
  label: string;
}> = [
  { id: "newest", label: "Newest" },
  { id: "likes", label: "Most liked" },
  { id: "updated", label: "Recently updated" },
  { id: "oldest", label: "Oldest" },
  { id: "alphabetical", label: "A–Z" },
];

/** Browse format filter — studio ratios only. */
export const COMMUNITY_ASPECT_OPTIONS = [
  "all",
  "1:1",
  "4:5",
  "9:16",
  "16:9",
] as const;

export type CommunityAspectId = (typeof COMMUNITY_ASPECT_OPTIONS)[number];

export function isCommunityAspect(value: string): value is CommunityAspectId {
  return (COMMUNITY_ASPECT_OPTIONS as readonly string[]).includes(value);
}

/** Slide-count buckets for community browse. */
export const COMMUNITY_LENGTH_OPTIONS = [
  "all",
  "short",
  "medium",
  "long",
] as const;

export type CommunityLengthId = (typeof COMMUNITY_LENGTH_OPTIONS)[number];

export function isCommunityLength(value: string): value is CommunityLengthId {
  return (COMMUNITY_LENGTH_OPTIONS as readonly string[]).includes(value);
}

export function matchesCommunityLength(
  slideCount: number,
  length: CommunityLengthId,
): boolean {
  if (length === "all") return true;
  if (length === "short") return slideCount >= 1 && slideCount <= 5;
  if (length === "medium") return slideCount >= 6 && slideCount <= 10;
  return slideCount >= 11;
}

/** How many categories to show before “Show more”. */
export const COMMUNITY_CATEGORY_PREVIEW = 8;