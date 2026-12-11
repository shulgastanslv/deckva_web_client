"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import type { CommunityProjectListItem } from "@/actions/community";
import { CommunityMasonry } from "@/components/studio/browse/community-masonry";
import { StudioSectionHeader } from "@/components/studio/ui/studio-section-header";
import {
  buildCommunityDiscovery,
  pickRandomCategories,
  type CommunityDiscoveryShelf,
} from "@/lib/community/discovery-sections";

function shelfCopy(
  shelf: CommunityDiscoveryShelf,
  t: (key: string, values?: Record<string, string>) => string,
): { title: string; hint?: string } {
  if (shelf.kind === "tops") {
    return { title: t("tops"), hint: t("topsHint") };
  }
  if (shelf.kind === "forYou") {
    return { title: t("moreForYou"), hint: t("moreForYouHint") };
  }
  return {
    title: shelf.title,
    hint: t("categoryShelfHint", { category: shelf.title }),
  };
}

export function CommunityDiscovery({
  projects,
  onOpen,
}: {
  projects: CommunityProjectListItem[];
  onOpen: (id: string) => void;
}) {
  const t = useTranslations("studio.browse");
  const [randomCategories, setRandomCategories] = useState<string[]>([]);

  useEffect(() => {
    if (projects.length === 0) return;
    setRandomCategories((prev) => {
      if (prev.length > 0) {
        const stillValid = prev.every((cat) =>
          projects.some((p) => p.category === cat),
        );
        if (stillValid) return prev;
      }
      return pickRandomCategories(projects, 3);
    });
  }, [projects]);

  const shelves = useMemo(
    () => buildCommunityDiscovery(projects, randomCategories),
    [projects, randomCategories],
  );

  if (shelves.length === 0) return null;

  return (
    <div className="flex flex-col">
      {shelves.map((shelf) => {
        const copy = shelfCopy(shelf, t);
        return (
          <section key={shelf.id} className="mt-10 first:mt-0">
            <StudioSectionHeader title={copy.title} hint={copy.hint} />
            <CommunityMasonry items={shelf.items} onOpen={onOpen} />
          </section>
        );
      })}
    </div>
  );
}
