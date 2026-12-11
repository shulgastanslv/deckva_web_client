"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { LayoutTemplateIcon as LayoutTemplate } from "@/components/icons/layout-template";

import type { CommunityProjectListItem } from "@/actions/community";
import { CommunityPreviewDialog } from "@/components/studio/dialogs/community-preview-dialog";
import {
  SlideStackPreview,
  wideCardClass,
} from "@/components/studio/browse/slide-stack-preview";
import {
  StudioLibraryLink,
  StudioLibraryMenu,
  communityLibraryHref,
} from "@/components/studio/start/studio-library-menu";
import { StudioSectionHeader } from "@/components/studio/ui/studio-section-header";
import { useCommunityProjects } from "@/lib/studio/queries";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

function TemplateThumb({
  item,
  onOpen,
}: {
  item: CommunityProjectListItem;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "group flex w-full min-w-0 cursor-pointer flex-col gap-2 text-left transition-opacity duration-200 hover:opacity-90",
        wideCardClass(item.aspectRatio || "4:5"),
      )}
    >
      <span className="transition-transform duration-200 group-hover:scale-[0.985] group-active:scale-[0.97]">
        <SlideStackPreview
          urls={item.thumbnail ? [item.thumbnail] : []}
          slideCount={item.slideCount}
          aspectRatio={item.aspectRatio || "4:5"}
          empty={
            <span className="line-clamp-4 text-[13px] font-medium leading-snug text-muted-foreground">
              {item.title}
            </span>
          }
        />
      </span>
      <span className="truncate px-0.5 text-[13px] font-medium leading-5 tracking-tight text-foreground transition-colors duration-200 group-hover:text-foreground/70">
        {item.title}
      </span>
    </button>
  );
}

export function StudioTemplateSuggest() {
  const t = useTranslations("studio.templateSuggest");
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const [previewId, setPreviewId] = useState<string | null>(null);

  const communityQuery = useCommunityProjects(
    { sort: "likes", category: "all" },
    signedIn,
  );
  // 6 = even 2-col phone rows; still fills most of the 7-col desktop row.
  const items = (communityQuery.data?.projects ?? []).slice(0, 6);
  const ready = !communityQuery.isLoading;

  if (!signedIn) return null;
  if (ready && items.length === 0) {
    return (
      <section data-tour="templates" className="mt-8">
        <StudioSectionHeader title={t("label")} hint={t("hint")} />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md bg-muted/30 px-3.5 py-3">
          <LayoutTemplate className="size-5 shrink-0 stroke-[1.5] text-muted-foreground" />
          <p className="min-w-0 flex-1 text-[13px] leading-snug text-muted-foreground">
            {t("empty")}
          </p>
          <StudioLibraryLink className="inline-flex h-8 items-center gap-1.5 rounded-md bg-muted/50 px-3 text-[13px] font-normal text-foreground transition-colors hover:bg-muted/70" />
        </div>
      </section>
    );
  }

  if (!ready && items.length === 0) return null;

  return (
    <section data-tour="templates" className="mt-8">
      <StudioSectionHeader
        title={t("label")}
        hint={t("hint")}
        trailing={<StudioLibraryMenu />}
      />

      <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-6 md:grid-cols-7 md:gap-x-5 md:gap-y-8">
        {items.map((item) => (
          <TemplateThumb
            key={item.id}
            item={item}
            onOpen={() => {
              trackEvent("studio_template_suggest", {
                action: "open",
                projectId: item.id,
              });
              setPreviewId(item.id);
            }}
          />
        ))}
      </div>

      <p className="mt-3 text-[13px] leading-snug text-muted-foreground">
        {t.rich("publish", {
          link: (chunks) => (
            <Link
              href={communityLibraryHref()}
              onClick={() =>
                trackEvent("studio_template_suggest", { action: "publish_hint" })
              }
              className="text-foreground underline-offset-2 hover:underline"
            >
              {chunks}
            </Link>
          ),
        })}
      </p>

      <CommunityPreviewDialog
        projectId={previewId}
        open={Boolean(previewId)}
        onOpenChange={(next) => {
          if (!next) setPreviewId(null);
        }}
        onSelectProject={setPreviewId}
      />
    </section>
  );
}
