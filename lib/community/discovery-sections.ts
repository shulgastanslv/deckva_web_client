import type { CommunityProjectListItem } from "@/actions/community";
import { isTopTemplate } from "@/lib/community/top-template";

const SHELF_TAKE = 7;
const MORE_TAKE = 14;

export type CommunityDiscoveryShelf = {
  id: string;
  title: string;
  kind: "category" | "tops" | "forYou";
  items: CommunityProjectListItem[];
};

function shuffleInPlace<T>(items: T[], random = Math.random): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = items[i]!;
    items[i] = items[j]!;
    items[j] = tmp;
  }
  return items;
}

/** Categories that have enough templates for a shelf. */
export function eligibleDiscoveryCategories(
  projects: CommunityProjectListItem[],
  minCount = 2,
): string[] {
  const counts = new Map<string, number>();
  for (const project of projects) {
    const cat = project.category?.trim();
    if (!cat) continue;
    counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, count]) => count >= minCount)
    .map(([cat]) => cat)
    .sort((a, b) => a.localeCompare(b));
}

/** Pick up to `take` categories at random (stable if `random` is seeded). */
export function pickRandomCategories(
  projects: CommunityProjectListItem[],
  take = 3,
  random = Math.random,
): string[] {
  const eligible = eligibleDiscoveryCategories(projects);
  if (eligible.length <= take) return eligible;
  return shuffleInPlace([...eligible], random).slice(0, take);
}

function byLikesDesc(
  a: CommunityProjectListItem,
  b: CommunityProjectListItem,
): number {
  return b.likeCount - a.likeCount || a.title.localeCompare(b.title);
}

export function topTemplates(
  projects: CommunityProjectListItem[],
  take = SHELF_TAKE,
): CommunityProjectListItem[] {
  const sorted = [...projects].sort(byLikesDesc);
  const tops = sorted.filter((p) => isTopTemplate(p.likeCount));
  const rest = sorted.filter((p) => !isTopTemplate(p.likeCount));
  return [...tops, ...rest].slice(0, take);
}

export function categoryShelf(
  projects: CommunityProjectListItem[],
  category: string,
  take = SHELF_TAKE,
): CommunityProjectListItem[] {
  return projects
    .filter((p) => p.category === category)
    .sort(byLikesDesc)
    .slice(0, take);
}

export function moreTemplatesForYou(
  projects: CommunityProjectListItem[],
  excludeIds: Set<string>,
  take = MORE_TAKE,
  random = Math.random,
): CommunityProjectListItem[] {
  const rest = projects.filter((p) => !excludeIds.has(p.id));
  return shuffleInPlace([...rest], random).slice(0, take);
}

/** Build discovery shelves: 3 random categories → tops → more for you. */
export function buildCommunityDiscovery(
  projects: CommunityProjectListItem[],
  randomCategories: string[],
  random = Math.random,
): CommunityDiscoveryShelf[] {
  if (projects.length === 0) return [];

  const shelves: CommunityDiscoveryShelf[] = [];
  /** Prefer fresh cards in “for you” — skip category shelves, allow overlap with tops. */
  const fromCategories = new Set<string>();

  for (const category of randomCategories) {
    const items = categoryShelf(projects, category);
    if (items.length === 0) continue;
    for (const item of items) fromCategories.add(item.id);
    shelves.push({
      id: `category:${category}`,
      title: category,
      kind: "category",
      items,
    });
  }

  const tops = topTemplates(projects);
  if (tops.length > 0) {
    shelves.push({
      id: "tops",
      title: "tops",
      kind: "tops",
      items: tops,
    });
  }

  const more = moreTemplatesForYou(
    projects,
    fromCategories,
    MORE_TAKE,
    random,
  );
  if (more.length > 0) {
    shelves.push({
      id: "forYou",
      title: "forYou",
      kind: "forYou",
      items: more,
    });
  }

  return shelves;
}
