"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { StudioStyleCard } from "@/components/studio/pages/studio-style-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { ClapperboardIcon as Clapperboard } from "@/components/icons/clapperboard";
import { FilmIcon as Film } from "@/components/icons/film";
import { ImagesIcon as Images } from "@/components/icons/images";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { MegaphoneIcon as Megaphone } from "@/components/icons/megaphone";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { PresentationIcon as Presentation } from "@/components/icons/presentation";
import { SearchIcon as Search } from "@/components/icons/search";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { StoreIcon as Store } from "@/components/icons/store";
import { TypeIcon as Type } from "@/components/icons/type";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import { commandMatchesQuery } from "@/lib/studio/chat-commands";
import { StyleGlyph } from "@/components/studio/style-glyph";
import {
  ChatCommandKind,
  ChatCommandsTab,
  type ChatCommandsTab as ChatCommandsTabT,
} from "@/lib/studio/chat-types";
import { cn } from "@/lib/utils";

function KindIcon({ command }: { command: ChatCommand }) {
  const className = "size-3.5 stroke-[1.5] text-muted-foreground";
  if (command.kind === ChatCommandKind.Image) {
    return <Images className={className} />;
  }
  if (command.kind === ChatCommandKind.Video) {
    return <Film className={className} />;
  }
  if (command.kind === ChatCommandKind.Presentation) {
    return <Presentation className={className} />;
  }
  if (command.kind === ChatCommandKind.Ad) {
    return <Megaphone className={className} />;
  }
  if (command.kind === ChatCommandKind.Reel) {
    return <Clapperboard className={className} />;
  }
  if (command.kind === ChatCommandKind.Text) {
    return <Type className={className} />;
  }
  if (command.kind === ChatCommandKind.Style) {
    return (
      <StyleGlyph
        name={command.styleName ?? command.slash}
        colored={false}
        className="size-3.5 stroke-[1.5]"
      />
    );
  }
  if (
    command.kind === ChatCommandKind.Carousel ||
    command.kind === ChatCommandKind.Personal
  ) {
    return <Layers className={className} />;
  }
  if (command.kind === ChatCommandKind.SkillCreator) {
    return <Sparkles className={className} />;
  }
  return <BookOpen className={className} />;
}

export function ChatStylesBrowser({
  explore,
  favorites,
  personal,
  query,
  onQueryChange,
  showSearch = true,
  activeCommandId,
  activeStyleName,
  showAuto,
  showStar = true,
  onSelect,
  onPickAuto,
  onCreate,
  onStore,
  onFavorite,
  className,
  bodyClassName,
}: {
  explore: ChatCommand[];
  favorites: ChatCommand[];
  personal: ChatCommand[];
  query: string;
  onQueryChange?: (value: string) => void;
  showSearch?: boolean;
  activeCommandId?: string | null;
  activeStyleName?: string | null;
  showAuto?: boolean;
  /** Star affordance on row hover (replaces former “Details”). */
  showStar?: boolean;
  onSelect: (command: ChatCommand) => void;
  onPickAuto?: () => void;
  onCreate?: () => void;
  onStore?: () => void;
  onFavorite?: (personalId: string) => void;
  className?: string;
  bodyClassName?: string;
}) {
  const t = useTranslations("infinity.generate.commands");
  const tGen = useTranslations("infinity.generate");
  const [tab, setTab] = useState<ChatCommandsTabT>(ChatCommandsTab.Explore);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filter = (items: ChatCommand[]) =>
      items.filter((item) => commandMatchesQuery(item, q));
    return {
      explore: filter(explore),
      favorites: filter(favorites),
      personal: filter(personal),
    };
  }, [explore, favorites, personal, query]);

  const isSelected = (command: ChatCommand) => {
    if (activeCommandId && command.id === activeCommandId) return true;
    if (
      command.styleName &&
      activeStyleName &&
      command.styleName === activeStyleName &&
      !activeCommandId
    ) {
      return true;
    }
    return false;
  };

  const renderGrid = (
    items: ChatCommand[],
    emptyLabel: string,
    includeAuto = false,
  ) => {
    const showAutoCard =
      includeAuto && showAuto && !query.trim() && Boolean(onPickAuto);

    if (items.length === 0 && !showAutoCard) {
      return (
        <p className="px-1 py-6 text-center text-[12px] text-muted-foreground">
          {emptyLabel}
        </p>
      );
    }

    return (
      <div className="flex flex-col gap-0.5 p-0.5 pb-1.5">
        {showAutoCard && onPickAuto ? (
          <StudioStyleCard
            title={tGen("styleAuto")}
            description={null}
            kindIcon={
              <Sparkles className="size-3.5 stroke-[1.5] text-muted-foreground" />
            }
            selected={activeStyleName == null && !activeCommandId}
            density="panel"
            onOpen={onPickAuto}
          />
        ) : null}
        {items.map((command) => (
          <StudioStyleCard
            key={command.id}
            title={command.title}
            description={null}
            kindIcon={<KindIcon command={command} />}
            favorite={command.favorite}
            selected={isSelected(command)}
            density="panel"
            onFavorite={
              showStar && command.personalId && onFavorite
                ? () => onFavorite(command.personalId!)
                : undefined
            }
            onOpen={() => onSelect(command)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex items-center gap-1 px-2.5 pt-2.5 pb-1.5">
        <p className="min-w-0 flex-1 text-[13px] font-normal tracking-tight text-foreground">
          {t("title")}
        </p>
        {onCreate ? (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7 rounded-md"
            aria-label={t("create")}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onCreate();
            }}
          >
            <Plus className="size-3.5 stroke-[1.5]" />
          </Button>
        ) : null}
        {onStore ? (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7 rounded-md"
            aria-label={t("store")}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onStore();
            }}
          >
            <Store className="size-3.5 stroke-[1.5]" />
          </Button>
        ) : null}
      </div>

      {showSearch && onQueryChange ? (
        <div className="px-2.5 pb-1.5">
          <label className="flex h-8 items-center gap-2 rounded-md bg-muted/40 px-2.5">
            <Search className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={tGen("stylesSearch")}
              className="min-w-0 flex-1 bg-transparent text-[13px] font-normal text-foreground outline-none placeholder:text-muted-foreground"
              aria-label={tGen("stylesSearch")}
            />
          </label>
        </div>
      ) : null}

      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as ChatCommandsTabT)}
        className="gap-0"
      >
        <div className="px-2.5 pb-1.5">
          <TabsList className="h-8 w-full gap-0.5 p-0.5">
            <TabsTrigger
              value={ChatCommandsTab.Explore}
              className="h-7 flex-1 px-2 text-[12px] font-normal"
            >
              {t("explore")}
            </TabsTrigger>
            <TabsTrigger
              value={ChatCommandsTab.Favorites}
              className="h-7 flex-1 px-2 text-[12px] font-normal"
            >
              {t("favorites")}
            </TabsTrigger>
            <TabsTrigger
              value={ChatCommandsTab.Personal}
              className="h-7 flex-1 px-2 text-[12px] font-normal"
            >
              {t("personal")}
            </TabsTrigger>
          </TabsList>
        </div>

        <div
          className={cn(
            "max-h-[min(16rem,44vh)] overflow-y-auto overscroll-contain px-1.5",
            bodyClassName,
          )}
        >
          <TabsContent value={ChatCommandsTab.Explore} className="mt-0">
            {renderGrid(filtered.explore, t("emptyExplore"), true)}
          </TabsContent>
          <TabsContent value={ChatCommandsTab.Favorites} className="mt-0">
            {renderGrid(filtered.favorites, t("emptyFavorites"))}
          </TabsContent>
          <TabsContent value={ChatCommandsTab.Personal} className="mt-0">
            {renderGrid(filtered.personal, t("emptyPersonal"))}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
