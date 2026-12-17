"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import { listAiStyles, type AiStyleInfo } from "@/actions/generate-canvas";
import {
  listPersonalStyles,
  togglePersonalStyleFavorite,
  type PersonalStyleDto,
} from "@/actions/personal-styles";
import { StudioStyleCard } from "@/components/studio/pages/studio-style-card";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { FilmIcon as Film } from "@/components/icons/film";
import { ImagesIcon as Images } from "@/components/icons/images";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { ListFilterIcon as ListFilter } from "@/components/icons/list-filter";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { SearchIcon as Search } from "@/components/icons/search";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  normalizeStyleKey,
  titleCaseStyleLabel,
} from "@/lib/studio/ai-style-label";
import { localizeBuiltinCommands } from "@/lib/studio/chat-commands";
import { ChatCommandsTab, PersonalStyleKind } from "@/lib/studio/chat-types";
import { startSkillCreatorChat } from "@/lib/studio/start-skill-creator";
import { startStyleApplyChat } from "@/lib/studio/start-style-chat";
import { cn } from "@/lib/utils";

type KindFilter = "all" | "CAROUSEL" | "IMAGE" | "VIDEO";

type StyleCardModel = {
  id: string;
  title: string;
  description: string | null;
  kind: "carousel" | "image" | "video";
  favorite?: boolean;
  source: "explore" | "personal" | "command";
  styleName?: string;
  personalId?: string;
  commandSlash?: string;
};

function KindIcon({ kind }: { kind: StyleCardModel["kind"] }) {
  const className = "size-3.5 stroke-[1.5] text-muted-foreground";
  if (kind === "image") return <Images className={className} />;
  if (kind === "video") return <Film className={className} />;
  return <Layers className={className} />;
}

export function StudioStylesPage() {
  const t = useTranslations("studio.stylesPage");
  const tGen = useTranslations("infinity.generate");
  const tCommands = useTranslations("infinity.generate.commands");
  const tc = useTranslations("common");
  const locale = useLocale();
  const language = locale === "en" || locale === "be" ? locale : "ru";
  const router = useRouter();
  const { status } = useSession();
  const signedIn = status === "authenticated";

  const [tab, setTab] = useState<string>(ChatCommandsTab.Explore);
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [aiStyles, setAiStyles] = useState<AiStyleInfo[]>([]);
  const [personal, setPersonal] = useState<PersonalStyleDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const localizeStyle = (name: string) => {
    const key = normalizeStyleKey(name);
    if (tGen.has(`styleLabels.${key}`)) return tGen(`styleLabels.${key}`);
    return titleCaseStyleLabel(name);
  };

  const localizeHint = (name: string, fallback: string | null) => {
    const key = normalizeStyleKey(name);
    if (tGen.has(`styleHints.${key}`)) return tGen(`styleHints.${key}`);
    return fallback;
  };

  useEffect(() => {
    if (!signedIn) {
      setAiStyles([]);
      setPersonal([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void Promise.all([listAiStyles(), listPersonalStyles()]).then(
      ([ai, mine]) => {
        if (cancelled) return;
        if ("error" in ai) toast.error(ai.error);
        else setAiStyles(ai.styles);
        if ("error" in mine) toast.error(mine.error);
        else setPersonal(mine.styles);
        setLoading(false);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  const commandCards = useMemo<StyleCardModel[]>(() => {
    const builtins = localizeBuiltinCommands((key) => tCommands(key));
    return builtins.map((cmd) => ({
      id: cmd.id,
      title: cmd.title,
      description: cmd.description ?? null,
      kind:
        cmd.kind === "image"
          ? ("image" as const)
          : cmd.kind === "video"
            ? ("video" as const)
            : ("carousel" as const),
      source: "command" as const,
      commandSlash: cmd.slash,
    }));
  }, [tCommands]);

  const exploreCards = useMemo<StyleCardModel[]>(() => {
    const seen = new Set<string>();
    const styles: StyleCardModel[] = [];
    for (const style of aiStyles) {
      if (seen.has(style.name)) continue;
      seen.add(style.name);
      styles.push({
        id: `ai-${style.name}`,
        title: localizeStyle(style.name),
        description: localizeHint(style.name, style.description),
        kind: "carousel",
        source: "explore",
        styleName: style.name,
      });
    }
    return [...commandCards, ...styles];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiStyles, commandCards, locale]);

  const personalCards = useMemo<StyleCardModel[]>(
    () =>
      personal.map((style) => ({
        id: style.id,
        title: style.name,
        description: style.description,
        kind:
          style.kind === PersonalStyleKind.Image
            ? "image"
            : style.kind === PersonalStyleKind.Video
              ? "video"
              : "carousel",
        favorite: style.favorite,
        source: "personal" as const,
        personalId: style.id,
        styleName: style.styleName ?? undefined,
      })),
    [personal],
  );

  const cards = useMemo(() => {
    let list: StyleCardModel[] = [];
    if (tab === ChatCommandsTab.Explore) list = exploreCards;
    else if (tab === ChatCommandsTab.Favorites) {
      list = personalCards.filter((c) => c.favorite);
    } else list = personalCards;

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          (c.description ?? "").toLowerCase().includes(q),
      );
    }
    if (kindFilter !== "all") {
      const map = {
        CAROUSEL: "carousel",
        IMAGE: "image",
        VIDEO: "video",
      } as const;
      list = list.filter((c) => c.kind === map[kindFilter]);
    }
    return list;
  }, [tab, exploreCards, personalCards, query, kindFilter]);

  const createInChat = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const result = await startSkillCreatorChat({
        title: t("newStyleChat"),
        language,
      });
      if ("error" in result) {
        toast.error(result.error);
        return;
      }
      router.push(
        `/studio/editor?canvas=${encodeURIComponent(result.canvasId)}`,
      );
    } finally {
      setCreating(false);
    }
  };

  const toggleFavorite = async (id: string) => {
    const result = await togglePersonalStyleFavorite({ id });
    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    setPersonal((prev) =>
      prev.map((row) => (row.id === id ? result.style : row)),
    );
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-background dark:bg-muted/20">
      <header className="flex shrink-0 items-center gap-3 px-4 pb-2 pt-4 md:px-6">
        <h1 className="min-w-0 flex-1 text-[22px] font-semibold tracking-tight text-foreground">
          {t("title")}
        </h1>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" className="gap-1.5" disabled={creating}>
              {t("create")}
              <ChevronDown className="size-3.5 stroke-[1.5] opacity-70" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-48">
            <DropdownMenuItem
              className="gap-2"
              onSelect={() => void createInChat()}
            >
              <Plus className="size-4 stroke-[1.5]" />
              {t("createInChat")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <div className="flex shrink-0 flex-wrap items-center gap-2 px-4 pb-3 md:px-6">
        <Tabs value={tab} onValueChange={setTab} className="min-w-0 flex-1">
          <TabsList>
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
        </Tabs>

        <Popover open={searchOpen} onOpenChange={setSearchOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={cn("rounded-md", searchOpen && "bg-muted/60")}
              aria-label={t("search")}
            >
              <Search className="size-5 stroke-[1.5]" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72 p-2">
            <label className="flex h-10 items-center gap-2 rounded-md bg-muted/40 px-3">
              <Search className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
              />
            </label>
          </PopoverContent>
        </Popover>

        <Popover open={filterOpen} onOpenChange={setFilterOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={cn(
                "rounded-md",
                (filterOpen || kindFilter !== "all") && "bg-muted/60",
              )}
              aria-label={t("filter")}
            >
              <ListFilter className="size-5 stroke-[1.5]" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-52 p-1.5">
            {(
              [
                ["all", t("filterAll")],
                ["CAROUSEL", t("filterCarousel")],
                ["IMAGE", t("filterImage")],
                ["VIDEO", t("filterVideo")],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={cn(
                  "flex w-full items-center rounded-md px-2.5 py-2 text-left text-[13px] transition-colors",
                  kindFilter === value
                    ? "bg-muted/60 text-foreground"
                    : "text-foreground hover:bg-muted/40",
                )}
                onClick={() => {
                  setKindFilter(value);
                  setFilterOpen(false);
                }}
              >
                {label}
              </button>
            ))}
          </PopoverContent>
        </Popover>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-8 md:px-6">
        {!signedIn ? (
          <p className="py-16 text-center text-[14px] text-muted-foreground">
            {tc("signIn")}
          </p>
        ) : loading ? (
          <p className="py-16 text-center text-[14px] text-muted-foreground">
            {tc("loading")}
          </p>
        ) : cards.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <Sparkles className="size-8 stroke-[1.5] text-muted-foreground" />
            <p className="text-[15px] text-foreground">{t("empty")}</p>
            <p className="max-w-sm text-[13px] text-muted-foreground">
              {t("emptyHint")}
            </p>
            <Button type="button" onClick={() => void createInChat()}>
              {t("createInChat")}
            </Button>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-0.5">
            {cards.map((card) => (
              <StudioStyleCard
                key={card.id}
                title={card.title}
                description={card.description}
                favorite={card.favorite}
                kindIcon={<KindIcon kind={card.kind} />}
                onFavorite={
                  card.personalId
                    ? () => void toggleFavorite(card.personalId!)
                    : undefined
                }
                onOpen={() => {
                  void (async () => {
                    const result = await startStyleApplyChat({
                      title: card.title,
                      styleName: card.styleName ?? null,
                      personalStyleId: card.personalId ?? null,
                      builtinSlash:
                        card.source === "command"
                          ? card.commandSlash ?? null
                          : null,
                      language,
                    });
                    if ("error" in result) {
                      toast.error(result.error);
                      return;
                    }
                    router.push(
                      `/studio/editor?canvas=${encodeURIComponent(result.canvasId)}`,
                    );
                  })();
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
