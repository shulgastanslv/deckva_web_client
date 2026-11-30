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
import { Input } from "@/components/ui/input";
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

  const filteredRecent = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return recentPhotos;
    return recentPhotos.filter(
      (item) =>
        item.placeSrc.toLowerCase().includes(q) ||
        item.src.toLowerCase().includes(q),
    );
  }, [recentPhotos, search]);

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
  const showPhotos = !query || filteredRecent.length > 0;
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
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(SEARCH_PLACEHOLDER[category])}
            aria-label={t(SEARCH_PLACEHOLDER[category])}
            className={cn(sidebarFieldInput, "pl-9")}
          />
        </div>
      </div>

      <div aria-label={category === "general" ? t("text") : t(category)} className="w-full min-w-0 space-y-7">
        {category === "general" && showPhotos ? (
          <section className="space-y-2">
            <h3 className={sectionLabel}>{t("photos")}</h3>
            {filteredRecent.length > 0 ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className="text-[12px] font-normal text-muted-foreground">{t("recentlyUsed")}</span>
                  <button
                    type="button"
                    onClick={() => clearRecentPhotos()}
                    className="text-[12px] font-normal text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {tc("clear")}
                  </button>
                </div>
                <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                  {filteredRecent.map((item, index) => {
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
                          if (!manager || !src) return;
                          placeRecentPhoto(src);
                        }}
                        className="size-16 shrink-0 overflow-hidden rounded-md bg-muted/40"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.src} alt="" draggable={false} className="size-full object-cover" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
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
                <div className="relative">
                  <Link2 className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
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
                    className="pr-10 pl-9"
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
