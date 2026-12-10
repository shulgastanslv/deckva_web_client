"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { ArrowRightIcon as ArrowRight } from "@/components/icons/arrow-right";
import { LayoutTemplateIcon as LayoutTemplate } from "@/components/icons/layout-template";

import type { CommunityProjectListItem } from "@/actions/community";
import { CommunityPreviewDialog } from "@/components/studio/dialogs/community-preview-dialog";
import { SlideStackPreview } from "@/components/studio/browse/slide-stack-preview";
import { StudioSectionHeader } from "@/components/studio/ui/studio-section-header";
import { useCommunityProjects } from "@/lib/studio/queries";
import { trackEvent } from "@/lib/analytics";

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
      className="group flex w-[calc((100%-1.25rem)/2)] shrink-0 cursor-pointer flex-col gap-2.5 text-left transition-opacity duration-200 hover:opacity-90 xl:w-[calc((100%-3.75rem)/4)]"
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
      <span className="truncate px-0.5 text-[15px] font-medium leading-5 tracking-tight text-foreground transition-colors duration-200 group-hover:text-foreground/70">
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
  const items = (communityQuery.data?.projects ?? []).slice(0, 12);
  const ready = !communityQuery.isLoading;

  if (!signedIn) return null;
  if (ready && items.length === 0) {
    return (
      <section data-tour="templates" className="mt-10">
        <StudioSectionHeader title={t("label")} hint={t("hint")} />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md bg-muted/30 px-3.5 py-3">
          <LayoutTemplate className="size-5 shrink-0 stroke-[1.5] text-muted-foreground" />
          <p className="min-w-0 flex-1 text-[13px] leading-snug text-muted-foreground">
            {t("empty")}
          </p>
          <Link
            href="/studio/browse?tab=community"
            onClick={() =>
              trackEvent("studio_template_suggest", { action: "browse_empty" })
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-muted/50 px-3 text-[13px] font-normal text-foreground transition-colors hover:bg-muted/70"
          >
            {t("browse")}
            <ArrowRight className="size-3.5 opacity-60" />
          </Link>
        </div>
      </section>
    );
  }

  if (!ready && items.length === 0) return null;

  return (
    <section data-tour="templates" className="mt-10">
      <StudioSectionHeader
        title={t("label")}
        hint={t("hint")}
        trailing={
          <Link
            href="/studio/browse?tab=community"
            onClick={() =>
              trackEvent("studio_template_suggest", { action: "browse" })
            }
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-normal text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
          >
            {t("browse")}
            <ArrowRight className="size-3.5 opacity-60" />
          </Link>
        }
      />

      <div className="flex gap-5 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
              href="/studio/browse?tab=community"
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
