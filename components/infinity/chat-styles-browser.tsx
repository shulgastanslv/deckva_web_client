"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { StudioStyleCard } from "@/components/studio/pages/studio-style-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { FilmIcon as Film } from "@/components/icons/film";
import { ImagesIcon as Images } from "@/components/icons/images";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { SearchIcon as Search } from "@/components/icons/search";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import { commandMatchesQuery } from "@/lib/studio/chat-commands";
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
  if (
    command.kind === ChatCommandKind.Carousel ||
    command.kind === ChatCommandKind.Style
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
  onSelect,
  onPickAuto,
  onCreate,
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
  onSelect: (command: ChatCommand) => void;
  onPickAuto?: () => void;
  onCreate?: () => void;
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
        <p className="px-1 py-10 text-center text-[12px] text-muted-foreground">
          {emptyLabel}
        </p>
      );
    }

    return (
      <div className="flex flex-col gap-0.5 p-1 pb-2">
        {showAutoCard && onPickAuto ? (
          <StudioStyleCard
            title={tGen("styleAuto")}
            description={tGen("styleAutoHint")}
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
            description={command.description ?? `/${command.slash}`}
            kindIcon={<KindIcon command={command} />}
            favorite={command.favorite}
            selected={isSelected(command)}
            density="panel"
            onFavorite={
              command.personalId && onFavorite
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
      <div className="flex items-center gap-2 px-3.5 pt-3.5 pb-2">
        <p className="min-w-0 flex-1 text-[14px] font-semibold tracking-tight text-foreground">
          {t("title")}
        </p>
        {onCreate ? (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="rounded-md"
            aria-label={t("create")}
            onMouseDown={(e) => {
              e.preventDefault();
              onCreate();
            }}
          >
            <Plus className="size-4 stroke-[1.5]" />
          </Button>
        ) : null}
      </div>

      {showSearch && onQueryChange ? (
        <div className="px-3 pb-2">
          <label className="flex h-9 items-center gap-2 rounded-md bg-muted/40 px-3">
            <Search className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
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
        <div className="px-3 pb-2">
          <TabsList className="w-full">
            <TabsTrigger value={ChatCommandsTab.Explore}>
              {t("explore")}
            </TabsTrigger>
            <TabsTrigger value={ChatCommandsTab.Favorites}>
              {t("favorites")}
            </TabsTrigger>
            <TabsTrigger value={ChatCommandsTab.Personal}>
              {t("personal")}
            </TabsTrigger>
          </TabsList>
        </div>

        <div
          className={cn(
            "max-h-[min(22rem,50vh)] overflow-y-auto overscroll-contain px-2",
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
