"use client";

import { StarIcon as Star } from "@/components/icons/star";
import { useTranslations } from "next-intl";

import type { ProjectListItem } from "@/actions/projects";
import { useCardMeta } from "@/components/studio/lib/card-meta";
import { StudioProjectMenu } from "@/components/studio/browse/studio-project-menu";
import { StudioProjectOwner } from "@/components/studio/browse/studio-project-owner";
import { SlideStackPreview } from "@/components/studio/browse/slide-stack-preview";
import { cn } from "@/lib/utils";

function CarouselStackPreview({
  project,
  untitled,
}: {
  project: ProjectListItem;
  untitled: string;
}) {
  const urls =
    project.previewUrls?.length > 0
      ? project.previewUrls
      : project.previewUrl
        ? [project.previewUrl]
        : [];

  return (
    <SlideStackPreview
      urls={urls}
      slideCount={project.slideCount}
      aspectRatio={project.aspectRatio}
      empty={
        <span className="line-clamp-4 text-[13px] font-medium leading-snug text-muted-foreground">
          {project.title || untitled}
        </span>
      }
    />
  );
}

export function StudioProjectCard({
  project,
  selected = false,
  inTrash = false,
  onOpen,
  onToggleSelect,
  onChanged,
  onSelectAll,
}: {
  project: ProjectListItem;
  selected?: boolean;
  inTrash?: boolean;
  onOpen: () => void;
  onToggleSelect?: (opts?: { additive?: boolean }) => void;
  onChanged: () => void;
  onSelectAll?: () => void;
}) {
  const tc = useTranslations("common");
  const metaLine = useCardMeta();
  return (
    <article
      data-project-id={project.id}
      className={cn(
        "group relative flex cursor-pointer flex-col gap-2.5 select-none transition-opacity duration-200 hover:opacity-90",
        selected && "opacity-100",
      )}
    >
      <button
        type="button"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) {
            e.preventDefault();
            onToggleSelect?.({ additive: true });
            return;
          }
          onOpen();
        }}
        className={cn(
          "relative w-full cursor-pointer rounded-md text-left transition-transform duration-200 group-hover:scale-[0.985] group-active:scale-[0.97]",
          selected && "ring-2 ring-foreground/80 ring-offset-2 ring-offset-background",
        )}
      >
        <CarouselStackPreview project={project} untitled={tc("untitled")} />

        <span
          role="button"
          tabIndex={0}
          aria-pressed={selected}
          className={cn(
            "absolute top-2 left-2 z-[4] flex size-5 items-center justify-center rounded-md border border-border/60 bg-background",
            selected
              ? "border-foreground bg-foreground text-background"
              : "hover:border-foreground/40",
          )}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onToggleSelect?.({ additive: true });
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              onToggleSelect?.({ additive: true });
            }
          }}
        >
          {selected ? (
            <span className="block size-2 rounded-[2px] bg-background" />
          ) : null}
        </span>

        {project.isSaved ? (
          <span className="absolute bottom-3 left-2 z-[4]">
            <Star
              variant="solid"
              className="size-5 text-amber-400 drop-shadow-sm dark:text-amber-300"
            />
          </span>
        ) : null}
      </button>

      <div
        className="absolute top-1.5 right-1.5 z-10 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100"
        onClick={(e) => e.stopPropagation()}
      >
        <StudioProjectMenu
          project={project}
          inTrash={inTrash}
          onChanged={onChanged}
          onSelectAll={onSelectAll}
        />
      </div>

      <button type="button" onClick={onOpen} className="flex w-full cursor-pointer flex-col gap-1.5 px-0.5 text-left">
        <p className="truncate text-[15px] font-medium leading-5 tracking-tight text-foreground transition-colors duration-200 group-hover:text-foreground/70">
          {project.title || tc("untitled")}
        </p>
        <StudioProjectOwner
          name={project.authorName}
          image={project.authorImage}
          verified={project.authorIsAdmin}
          className="h-5 min-w-0 gap-2"
        />
        <p className="truncate text-[13px] leading-5 text-muted-foreground">
          {metaLine.size(project.aspectRatio)} · {metaLine.when(project.updatedAt)}
        </p>
      </button>
    </article>
  );
}
