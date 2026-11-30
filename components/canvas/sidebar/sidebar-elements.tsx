"use client";

import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { ImageIcon } from "@/components/icons/image";
import { LinkIcon as Link2 } from "@/components/icons/link";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { SearchIcon as Search } from "@/components/icons/search";
import type { DragEvent, ReactNode } from "react";
import type { Group } from "fabric";
import { FilterMenu } from "@/components/canvas/sidebar/filter-menu";
import { Input } from "@/components/ui/input";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useElementLibrary,
  type ElementItem,
} from "@/components/canvas/use-element-library";
import type { FrameKind } from "@/lib/canvas/frames";
import { FramesPicker } from "@/components/canvas/sidebar/frames-picker";
import { CodeBlockSettings } from "@/components/canvas/code-block-inspector";
import { beginImageDrag, endImageDrag } from "@/lib/canvas/image-drag";
import {
  sidebarFieldInput,
  sidebarPanel,
} from "@/components/canvas/sidebar/sidebar-ui";
import { isCodeBlock } from "@/lib/canvas/code-block";
import { useSelectedObject } from "@/hooks/use-selected-object";
import {
  clearRecentPhotos,
  readRecentPhotos,
  resolveRecentPlaceSrc,
  RECENT_PHOTOS_CHANGED,
  type RecentPhoto,
} from "@/lib/canvas/recent-photos";

type Category = "general" | "frames" | "code";

const SEARCH_PLACEHOLDER: Record<
  Category,
  "search" | "searchDevices" | "searchThemes"
> = {
  general: "search",
  frames: "searchDevices",
  code: "searchThemes",
};

const NAME_KEY = {
  heading: "heading",
  subtitle: "subtitle",
  paragraph: "paragraph",
  quote: "quote",
  rectangle: "rectangle",
  circle: "circle",
  triangle: "triangle",
  diamond: "diamond",
  star: "star",
  hexagon: "hexagon",
  ellipse: "ellipse",
  line: "line",
  divider: "divider",
} as const;

const TEXT_STYLE: Record<
  string,
  {
    label: "addHeading" | "addSubheading" | "addBodyText" | "addQuote";
    className: string;
  }
> = {
  heading: {
    label: "addHeading",
    className: "text-[26px] font-bold leading-tight tracking-tight",
  },
  subtitle: {
    label: "addSubheading",
    className: "text-[18px] font-semibold leading-snug",
  },
  paragraph: {
    label: "addBodyText",
    className: "text-[14px] font-normal leading-snug",
  },
  quote: {
    label: "addQuote",
    className: "text-[16px] font-medium leading-snug",
  },
};

const sectionLabel = "px-1 text-[12px] font-normal text-muted-foreground";

const iconField =
  "pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground";

type RecentFilter = "all" | "uploads" | "links" | "today";

function isLinkSrc(src: string) {
  return /^https?:\/\//i.test(src);
}

function RecentPhotosHover({
  photos,
  children,
  onPlace,
  onClear,
}: {
  photos: RecentPhoto[];
  children: ReactNode;
  onPlace: (src: string) => void;
  onClear: () => void;
}) {
  const t = useTranslations("editor.elements");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RecentFilter>("all");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const today = start.getTime();
    return photos.filter((item) => {
      const src = item.placeSrc || item.src;
      const link = isLinkSrc(src);
      if (filter === "uploads" && link) return false;
      if (filter === "links" && !link) return false;
      if (filter === "today" && item.addedAt < today) return false;
      if (q && !src.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [photos, query, filter]);

  return (
    <HoverCard
      open={photos.length > 0 && (open || filterOpen)}
      onOpenChange={(next) => {
        if (!next && filterOpen) return;
        setOpen(next);
      }}
      openDelay={160}
      closeDelay={180}
    >
      <HoverCardTrigger asChild>{children}</HoverCardTrigger>
      {photos.length > 0 ? (
        <HoverCardContent
          align="start"
          side="bottom"
          sideOffset={8}
          className="w-(--radix-hover-card-trigger-width) rounded-2xl border-0 bg-popover p-2 shadow-sm ring-0 dark:border dark:border-border/50"
          onPointerDown={(event) => event.stopPropagation()}
        >
          <div className="flex items-center gap-1.5">
            <div className="relative min-w-0 flex-1">
              <Search className={iconField} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("recentSearch")}
                aria-label={t("recentSearch")}
                className="h-10 w-full rounded-md border-none bg-muted/40 pl-10 text-[13px] text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>
            <FilterMenu
              value={filter}
              ariaLabel={t("recentFilter")}
              className="size-10 bg-muted/40"
              onOpenChange={setFilterOpen}
              onChange={(id) => setFilter(id as RecentFilter)}
              groups={[
                {
                  options: [
                    { id: "all", label: t("recentAll") },
                    { id: "uploads", label: t("recentUploads") },
                    { id: "links", label: t("recentLinks") },
                    { id: "today", label: t("recentToday") },
                  ],
                },
              ]}
            />
          </div>
          <div className="mt-2 flex items-center justify-between px-1">
            <span className="text-[12px] text-muted-foreground">{t("recentlyUsed")}</span>
            <button
              type="button"
              onClick={onClear}
              className="text-[12px] text-muted-foreground hover:text-foreground"
            >
              {tc("clear")}
            </button>
          </div>
          {visible.length === 0 ? (
            <p className="px-1 py-4 text-[13px] text-muted-foreground">{t("recentEmpty")}</p>
          ) : (
            <div className="mt-1.5 grid max-h-48 grid-cols-4 gap-1.5 overflow-y-auto">
              {visible.map((item, index) => {
                const src = resolveRecentPlaceSrc(item);
                const label = `${t("photos")} ${index + 1}`;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={label}
                    draggable={Boolean(src)}
                    onDragStart={(event: DragEvent<HTMLButtonElement>) => {
                      if (!src) return;
                      beginImageDrag(src);
                      event.dataTransfer.effectAllowed = "copy";
                      event.dataTransfer.setData("text/plain", "deckva-image");
                    }}
                    onDragEnd={() => endImageDrag()}
                    onClick={() => {
                      if (!src) return;
                      onPlace(src);
                    }}
                    className="aspect-square overflow-hidden rounded-md bg-muted/40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.src} alt="" draggable={false} className="size-full object-cover" />
                  </button>
                );
              })}
            </div>
          )}
        </HoverCardContent>
      ) : null}
    </HoverCard>
  );
}

function itemName(
  label: string,
  t: (key: (typeof NAME_KEY)[keyof typeof NAME_KEY]) => string,
) {
  const key = NAME_KEY[label.toLowerCase() as keyof typeof NAME_KEY];
  return key ? t(key) : label;
}

function ElementTile({
  name,
  disabled,
  onClick,
  children,
}: {
  name: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={name}
          disabled={disabled}
          onClick={onClick}
          className="flex aspect-square min-w-0 items-center justify-center rounded-md bg-muted/40 text-foreground transition-colors hover:bg-muted/60 disabled:opacity-40"
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={6}>
        {name}
      </TooltipContent>
    </Tooltip>
  );
}

function filterItems(items: ElementItem[], search: string) {
  const q = search.trim().toLowerCase();
  if (!q) return items;
  return items.filter(
    (item) =>
      item.label.toLowerCase().includes(q) ||
      (item.title?.toLowerCase().includes(q) ?? false),
  );
}

export function SidebarElements({ category }: { category: Category }) {
  const t = useTranslations("editor.elements");
  const tc = useTranslations("common");
  const {
    manager,
    sections,
    frameInputRef,
    imageUrl,
    setImageUrl,
    urlLoading,
    urlError,
    setUrlError,
    addImageFromFile,
    handleFrameFileChange,
    addImageFromUrl,
    placeRecentPhoto,
  } = useElementLibrary();

  const { selectedObject } = useSelectedObject();
  const [search, setSearch] = useState("");
  const [photoDrag, setPhotoDrag] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSearch("");
  }, [category]);
  const [recentPhotos, setRecentPhotos] = useState<RecentPhoto[]>([]);

  useEffect(() => {
    const sync = () => setRecentPhotos(readRecentPhotos());
    sync();
    window.addEventListener(RECENT_PHOTOS_CHANGED, sync);
    return () => window.removeEventListener(RECENT_PHOTOS_CHANGED, sync);
  }, []);

  const codeGroup =
    selectedObject && isCodeBlock(selectedObject)
      ? (selectedObject as Group)
      : null;

  const textItems = useMemo(() => {
    const section = sections.find((s) => s.id === "elements-text");
    return filterItems(section?.items ?? [], search);
  }, [sections, search]);

  const shapeItems = useMemo(() => {
    const section = sections.find((s) => s.id === "elements-shapes");
    return filterItems(section?.items ?? [], search);
  }, [sections, search]);

  const query = search.trim();
  const showText = !query || textItems.length > 0;
  const showPhotos = !query;
  const showShapes = !query || shapeItems.length > 0;

  return (
    <TooltipProvider delayDuration={300}>
    <div className={cn(sidebarPanel, "w-full max-w-full overflow-x-hidden")}>
      <input
        type="file"
        ref={frameInputRef}
        onChange={handleFrameFileChange}
        accept="image/*"
        className="hidden"
        disabled={!manager}
      />

      <div className="sticky top-0 z-10 flex w-full min-w-0 items-center gap-1.5 bg-background/95 pb-0.5 backdrop-blur-sm">
        <div className="relative min-w-0 flex-1">
          <Search className={iconField} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(SEARCH_PLACEHOLDER[category])}
            aria-label={t(SEARCH_PLACEHOLDER[category])}
            className={cn(sidebarFieldInput, "pl-10")}
          />
        </div>
      </div>

      <div aria-label={category === "general" ? t("text") : t(category)} className="w-full min-w-0 space-y-7">
        {category === "general" && showPhotos ? (
          <section className="space-y-2">
            <h3 className={sectionLabel}>{t("photos")}</h3>
            {query ? null : (
              <div className="space-y-1.5">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={!manager}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) addImageFromFile(file);
                  }}
                />
                <RecentPhotosHover
                  photos={recentPhotos}
                  onPlace={(src) => {
                    if (!manager) return;
                    placeRecentPhoto(src);
                  }}
                  onClear={() => clearRecentPhotos()}
                >
                <button
                  type="button"
                  disabled={!manager}
                  onClick={() => photoInputRef.current?.click()}
                  onDragOver={(event) => {
                    event.preventDefault();
                    if (manager) setPhotoDrag(true);
                  }}
                  onDragLeave={() => setPhotoDrag(false)}
                  onDrop={(event) => {
                    event.preventDefault();
                    setPhotoDrag(false);
                    const file = event.dataTransfer.files?.[0];
                    if (file && manager) addImageFromFile(file);
                  }}
                  className={cn(
                    "flex min-h-36 w-full flex-col items-center justify-center gap-1.5 rounded-md border-none bg-muted/40 px-4 text-center shadow-none transition-colors hover:bg-muted/60 disabled:opacity-40",
                    photoDrag && "bg-muted/60",
                  )}
                >
                  <ImageIcon className="size-5 shrink-0 text-muted-foreground" />
                  <span className="text-[13px] font-normal text-foreground">{t("uploadOrDrop")}</span>
                  <span className="text-[12px] font-normal text-muted-foreground">{t("pasteHint")}</span>
                </button>
                </RecentPhotosHover>
                <div className="relative">
                  <Link2 className={iconField} />
                  <Input
                    type="url"
                    placeholder={t("pasteImageUrl")}
                    value={imageUrl}
                    disabled={!manager}
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      setUrlError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void addImageFromUrl();
                      }
                    }}
                    className="pr-10 pl-10"
                  />
                  <button
                    type="button"
                    aria-label={tc("add")}
                    disabled={!manager || urlLoading || !imageUrl.trim()}
                    onClick={() => void addImageFromUrl()}
                    className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-0"
                  >
                    {urlLoading ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Plus className="size-4" />
                    )}
                  </button>
                </div>
                {urlError ? (
                  <p className="px-1 text-[13px] text-destructive">{urlError}</p>
                ) : null}
              </div>
            )}
          </section>
        ) : null}

        {category === "general" && showText ? (
          <section className="space-y-2">
            <h3 className={sectionLabel}>{t("text")}</h3>
            {textItems.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-muted-foreground">
                {t("noTextStyles")}
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {textItems.map((item) => {
                  const style = TEXT_STYLE[item.label.toLowerCase()] ?? {
                    label: "addBodyText" as const,
                    className: "text-[15px] font-medium leading-snug",
                  };
                  return (
                    <button
                      key={item.label}
                      type="button"
                      disabled={!manager}
                      onClick={item.action}
                      className="flex w-full min-w-0 items-center overflow-hidden rounded-md bg-muted/40 px-3.5 py-3 text-left text-foreground transition-colors hover:bg-muted/60 disabled:opacity-40"
                    >
                      <span className={cn("truncate", style.className)}>{t(style.label)}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        ) : null}

        {category === "general" && showShapes ? (
          <section className="space-y-1.5">
            <h3 className={sectionLabel}>{t("shapes")}</h3>
            {shapeItems.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-muted-foreground">
                {t("noShapes")}
              </p>
            ) : (
              <div className="grid w-full grid-cols-4 gap-1.5">
                {shapeItems.map((item) => {
                  const Icon = item.icon;
                  const name = itemName(item.label, t);
                  return (
                    <ElementTile
                      key={item.label}
                      name={name}
                      disabled={!manager}
                      onClick={item.action}
                    >
                      <Icon size={22} />
                    </ElementTile>
                  );
                })}
              </div>
            )}
          </section>
        ) : null}

        {category === "frames" ? (
          <FramesPicker
            disabled={!manager}
            search={search}
            onPlace={(kind, layout, options) => {
              if (!manager) return;
              void (async () => {
                await manager.objects.addFrameLayout(
                  kind as FrameKind,
                  layout,
                  undefined,
                  { fit: options.fit },
                );
                manager.commit();
              })();
            }}
          />
        ) : null}

        {category === "code" ? (
          <CodeBlockSettings
            group={codeGroup}
            search={search}
            onAdd={(options) => manager?.objects.addCodeBlock(options)}
          />
        ) : null}
      </div>
    </div>
    </TooltipProvider>
  );
}
