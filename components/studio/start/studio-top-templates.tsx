"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { LayoutTemplateIcon as LayoutTemplate } from "@/components/icons/layout-template";

import type { CommunityProjectListItem } from "@/actions/community";
import { StudioCreateMenu } from "@/components/studio/create/studio-create-menu";
import { CommunityPreviewDialog } from "@/components/studio/dialogs/community-preview-dialog";
import { useStudioCreate } from "@/components/studio/lib/use-studio-create";
import {
  StudioHomeTemplateGrid,
  StudioHomeTemplateThumb,
} from "@/components/studio/start/studio-home-template-strip";
import {
  StudioLibraryLink,
  StudioLibraryMenu,
  communityLibraryHref,
} from "@/components/studio/start/studio-library-menu";
import { StudioSectionHeader } from "@/components/studio/ui/studio-section-header";
import {
  FEATURED_BY_DECKVA_IDS,
  HOME_TEMPLATE_STRIP_COUNT,
} from "@/lib/studio/featured-by-deckva";
import { useCommunityProjects } from "@/lib/studio/queries";
import { trackEvent } from "@/lib/analytics";

function pickTopTemplates(
  projects: CommunityProjectListItem[],
): CommunityProjectListItem[] {
  return projects.slice(0, HOME_TEMPLATE_STRIP_COUNT);
}

function pickFeatured(
  projects: CommunityProjectListItem[],
  topIds: Set<string>,
): CommunityProjectListItem[] {
  const curated = FEATURED_BY_DECKVA_IDS.map((id) =>
    projects.find((item) => item.id === id),
  ).filter((item): item is CommunityProjectListItem => Boolean(item));

  if (curated.length > 0) {
    return curated.slice(0, HOME_TEMPLATE_STRIP_COUNT);
  }

  return projects
    .filter((item) => !topIds.has(item.id))
    .slice(0, HOME_TEMPLATE_STRIP_COUNT);
}

function EmptyStrip({
  title,
  hint,
  empty,
}: {
  title: string;
  hint: string;
  empty: string;
}) {
  return (
    <section className="mt-8">
      <StudioSectionHeader title={title} hint={hint} />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md bg-muted/30 px-3.5 py-3">
        <LayoutTemplate className="size-5 shrink-0 stroke-[1.5] text-muted-foreground" />
        <p className="min-w-0 flex-1 text-[13px] leading-snug text-muted-foreground">
          {empty}
        </p>
        <StudioLibraryLink className="inline-flex h-8 items-center gap-1.5 rounded-md bg-muted/50 px-3 text-[13px] font-normal text-foreground transition-colors hover:bg-muted/70" />
      </div>
    </section>
  );
}

const trailingBtnClass =
  "shrink-0 gap-1.5 rounded-md border-none bg-muted/25 px-2.5 text-[13px] font-normal text-muted-foreground shadow-none hover:bg-muted/50 hover:text-foreground data-[state=open]:bg-muted/50 data-[state=open]:text-foreground sm:px-3";

export function StudioTopTemplates({
  onBrandKit,
  onConnectors,
}: {
  onBrandKit?: () => void;
  onConnectors?: () => void;
} = {}) {
  const t = useTranslations("studio");
  const tTop = useTranslations("studio.topTemplates");
  const tFeatured = useTranslations("studio.featuredByDeckva");
  const create = useStudioCreate();
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const [previewId, setPreviewId] = useState<string | null>(null);

  const sectionTrailing = (
    <div className="flex shrink-0 items-center gap-2">
      <StudioLibraryMenu triggerClassName={trailingBtnClass} />
      <span data-tour="create">
        <StudioCreateMenu
          onBlank={create.openBlank}
          onFigmaImport={create.openFigmaImport}
          onJsonImport={create.openJsonImport}
          onTemplates={create.openCommunity}
          onBrandKit={onBrandKit}
          onConnectors={onConnectors}
          label={t("otherWays")}
          align="end"
          triggerClassName={trailingBtnClass}
        />
      </span>
    </div>
  );

  const communityQuery = useCommunityProjects(
    { sort: "likes", category: "all" },
    signedIn,
  );
  const projects = communityQuery.data?.projects ?? [];
  const topItems = useMemo(() => pickTopTemplates(projects), [projects]);
  const topIds = useMemo(
    () => new Set(topItems.map((item) => item.id)),
    [topItems],
  );
  const featuredItems = useMemo(
    () => pickFeatured(projects, topIds),
    [projects, topIds],
  );
  const ready = !communityQuery.isLoading;

  if (!signedIn) return null;
  if (!ready && projects.length === 0) return null;

  const openPreview = (
    source: "top" | "featured",
    projectId: string,
  ) => {
    trackEvent("studio_home_templates", { action: "open", source, projectId });
    setPreviewId(projectId);
  };

  return (
    <>
      {ready && topItems.length === 0 ? (
        <EmptyStrip
          title={tTop("label")}
          hint={tTop("hint")}
          empty={tTop("empty")}
        />
      ) : topItems.length > 0 ? (
        <section data-tour="top-templates" className="mt-8">
          <StudioSectionHeader
            title={tTop("label")}
            hint={tTop("hint")}
            trailing={sectionTrailing}
          />
          <StudioHomeTemplateGrid>
            {topItems.map((item) => (
              <StudioHomeTemplateThumb
                key={item.id}
                item={item}
                onOpen={() => openPreview("top", item.id)}
              />
            ))}
          </StudioHomeTemplateGrid>
          <p className="mt-3 text-[13px] leading-snug text-muted-foreground">
            {tTop.rich("browseMore", {
              link: (chunks) => (
                <Link
                  href={communityLibraryHref()}
                  onClick={() =>
                    trackEvent("studio_home_templates", {
                      action: "browse_all",
                      source: "top",
                    })
                  }
                  className="text-foreground underline-offset-2 hover:underline"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </section>
      ) : null}

      {featuredItems.length > 0 ? (
        <section data-tour="featured-templates" className="mt-10">
          <StudioSectionHeader
            title={tFeatured("label")}
            hint={tFeatured("hint")}
          />
          <StudioHomeTemplateGrid>
            {featuredItems.map((item) => (
              <StudioHomeTemplateThumb
                key={item.id}
                item={item}
                onOpen={() => openPreview("featured", item.id)}
              />
            ))}
          </StudioHomeTemplateGrid>
        </section>
      ) : null}

      <CommunityPreviewDialog
        projectId={previewId}
        open={Boolean(previewId)}
        onOpenChange={(next) => {
          if (!next) setPreviewId(null);
        }}
        onSelectProject={setPreviewId}
      />
    </>
  );
}
