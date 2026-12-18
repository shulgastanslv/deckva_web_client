"use client";

import { useMemo, type ComponentType } from "react";
import { useLocale, useTranslations } from "next-intl";

import { ApertureIcon as Aperture } from "@/components/icons/aperture";
import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { BrushIcon as Brush } from "@/components/icons/brush";
import { CameraIcon as Camera } from "@/components/icons/camera";
import { CircleDotIcon as CircleDot } from "@/components/icons/circle-dot";
import { ClapperboardIcon as Clapperboard } from "@/components/icons/clapperboard";
import { DropletIcon as Droplet } from "@/components/icons/droplet";
import { FeatherIcon as Feather } from "@/components/icons/feather";
import { FilmIcon as Film } from "@/components/icons/film";
import { FlameIcon as Flame } from "@/components/icons/flame";
import { FlowerIcon as Flower } from "@/components/icons/flower";
import { FocusIcon as Focus } from "@/components/icons/focus";
import { GemIcon as Gem } from "@/components/icons/gem";
import { GraduationCapIcon as GraduationCap } from "@/components/icons/graduation-cap";
import { Grid2x2Icon as Grid2x2 } from "@/components/icons/grid-2x2";
import { type IconProps } from "@/components/icons/icon-base";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { LayoutTemplateIcon as LayoutTemplate } from "@/components/icons/layout-template";
import { LeafIcon as Leaf } from "@/components/icons/leaf";
import { MegaphoneIcon as Megaphone } from "@/components/icons/megaphone";
import { NewspaperIcon as Newspaper } from "@/components/icons/newspaper";
import { PaletteIcon as Palette } from "@/components/icons/palette";
import { PartyPopperIcon as PartyPopper } from "@/components/icons/party-popper";
import { PenToolIcon as PenTool } from "@/components/icons/pen-tool";
import { ScissorsIcon as Scissors } from "@/components/icons/scissors";
import { ScrollTextIcon as ScrollText } from "@/components/icons/scroll-text";
import { ShoppingBagIcon as ShoppingBag } from "@/components/icons/shopping-bag";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { SunIcon as Sun } from "@/components/icons/sun";
import { SwatchBookIcon as SwatchBook } from "@/components/icons/swatch-book";
import { TypeIcon as Type } from "@/components/icons/type";
import { UserIcon as User } from "@/components/icons/user";
import { ZapIcon as Zap } from "@/components/icons/zap";
import { XIcon as X } from "@/components/icons/x";
import {
  displayStyleLabel,
  normalizeStyleKey,
} from "@/lib/studio/ai-style-label";
import {
  STYLE_THEME_CATEGORIES,
  getStyleThemeCategory,
  localizeStyleText,
  pickRandomStyles,
  type StyleTheme,
  type StyleThemeCategoryId,
} from "@/lib/studio/styles";
import { cn } from "@/lib/utils";

export const PROMPT_CATEGORIES = [
  { id: "education" as const, Icon: GraduationCap },
  { id: "sales" as const, Icon: ShoppingBag },
  { id: "brand" as const, Icon: User },
  { id: "engage" as const, Icon: Sparkles },
  { id: "viral" as const, Icon: PartyPopper },
];

export type PromptCategoryId = StyleThemeCategoryId;

type StyleIcon = ComponentType<IconProps>;

const STYLE_ICONS: Record<string, StyleIcon> = {
  Minimal: Type,
  Bold: Flame,
  Soft: Feather,
  Neon: Zap,
  Noir: Aperture,
  Pastel: Flower,
  Brutal: Layers,
  Glass: Aperture,
  Grain: SwatchBook,
  Editorial: Newspaper,
  Swiss: LayoutTemplate,
  Poster: Megaphone,
  Magazine: BookOpen,
  Mint: Leaf,
  Sky: Sun,
  Sand: SwatchBook,
  Slate: Layers,
  Rose: Flower,
  Ivory: Feather,
  Ink: PenTool,
  Coral: Droplet,
  Film: Film,
  Polaroid: Camera,
  Retro: Clapperboard,
  Handmade: Brush,
  Marker: PenTool,
  Collage: Layers,
  Cutout: Scissors,
  Paper: Feather,
  Story: BookOpen,
  Warm: Sun,
  Quiz: CircleDot,
  Clean: Sparkles,
  Studio: Aperture,
  Fresh: Sparkles,
  Loud: Megaphone,
  Grid: Grid2x2,
  Gallery: Gem,
  Arc: Focus,
  Dot: CircleDot,
  Slab: Type,
  Focus: Focus,
  Proof: Gem,
  Viral: PartyPopper,
};

export function categoryIcon(id: StyleThemeCategoryId) {
  return (
    PROMPT_CATEGORIES.find((item) => item.id === id)?.Icon ?? GraduationCap
  );
}

function titledStyleKey(styleName: string): string {
  return normalizeStyleKey(styleName)
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

/** Icon for a carousel style chip (Mint, Film, s_quiz, …), not the prompt category. */
export function styleIcon(styleName: string): StyleIcon {
  return (
    STYLE_ICONS[styleName] ?? STYLE_ICONS[titledStyleKey(styleName)] ?? Palette
  );
}

/** Lovart-like tint per style — keeps chips colorful, not all muted. */
const STYLE_ICON_TONES: Record<string, string> = {
  Minimal: "text-slate-500 dark:text-slate-400",
  Bold: "text-orange-500 dark:text-orange-400",
  Soft: "text-pink-500 dark:text-pink-400",
  Neon: "text-fuchsia-500 dark:text-fuchsia-400",
  Noir: "text-zinc-500 dark:text-zinc-400",
  Pastel: "text-rose-400 dark:text-rose-300",
  Brutal: "text-amber-600 dark:text-amber-400",
  Glass: "text-cyan-500 dark:text-cyan-400",
  Grain: "text-stone-500 dark:text-stone-400",
  Editorial: "text-indigo-500 dark:text-indigo-400",
  Swiss: "text-red-500 dark:text-red-400",
  Poster: "text-orange-500 dark:text-orange-400",
  Magazine: "text-blue-600 dark:text-blue-400",
  Mint: "text-emerald-500 dark:text-emerald-400",
  Sky: "text-sky-500 dark:text-sky-400",
  Sand: "text-amber-500 dark:text-amber-400",
  Slate: "text-slate-500 dark:text-slate-400",
  Rose: "text-rose-500 dark:text-rose-400",
  Ivory: "text-stone-400 dark:text-stone-300",
  Ink: "text-violet-600 dark:text-violet-400",
  Coral: "text-orange-400 dark:text-orange-300",
  Film: "text-violet-500 dark:text-violet-400",
  Polaroid: "text-blue-500 dark:text-blue-400",
  Retro: "text-amber-500 dark:text-amber-400",
  Handmade: "text-teal-500 dark:text-teal-400",
  Marker: "text-lime-600 dark:text-lime-400",
  Collage: "text-blue-500 dark:text-blue-400",
  Cutout: "text-pink-500 dark:text-pink-400",
  Paper: "text-stone-500 dark:text-stone-400",
  Story: "text-indigo-500 dark:text-indigo-400",
  Warm: "text-orange-400 dark:text-orange-300",
  Quiz: "text-purple-500 dark:text-purple-400",
  Clean: "text-sky-500 dark:text-sky-400",
  Studio: "text-violet-500 dark:text-violet-400",
  Fresh: "text-emerald-400 dark:text-emerald-300",
  Loud: "text-rose-500 dark:text-rose-400",
  Grid: "text-amber-500 dark:text-amber-400",
  Gallery: "text-fuchsia-500 dark:text-fuchsia-400",
  Arc: "text-cyan-500 dark:text-cyan-400",
  Dot: "text-pink-400 dark:text-pink-300",
  Slab: "text-slate-600 dark:text-slate-400",
  Focus: "text-blue-500 dark:text-blue-400",
  Proof: "text-violet-500 dark:text-violet-400",
  Viral: "text-fuchsia-500 dark:text-fuchsia-400",
};

const STYLE_ICON_TONE_FALLBACK = [
  "text-violet-500 dark:text-violet-400",
  "text-blue-500 dark:text-blue-400",
  "text-orange-500 dark:text-orange-400",
  "text-pink-500 dark:text-pink-400",
  "text-emerald-500 dark:text-emerald-400",
  "text-amber-500 dark:text-amber-400",
  "text-indigo-500 dark:text-indigo-400",
  "text-rose-500 dark:text-rose-400",
  "text-cyan-500 dark:text-cyan-400",
  "text-fuchsia-500 dark:text-fuchsia-400",
] as const;

/** Tailwind text color class for a style chip icon. */
export function styleIconTone(styleName: string): string {
  const known =
    STYLE_ICON_TONES[styleName] ?? STYLE_ICON_TONES[titledStyleKey(styleName)];
  if (known) return known;
  let hash = 0;
  for (let i = 0; i < styleName.length; i += 1) {
    hash = (hash * 31 + styleName.charCodeAt(i)) >>> 0;
  }
  return STYLE_ICON_TONE_FALLBACK[hash % STYLE_ICON_TONE_FALLBACK.length]!;
}

export function StudioPromptStylesPanel({
  category,
  seedThemeId = null,
  onCategoryChange,
  onPick,
  onClose,
}: {
  category: PromptCategoryId;
  /** Theme opened from a style chip — pinned at the top of suggestions. */
  seedThemeId?: string | null;
  onCategoryChange: (id: PromptCategoryId) => void;
  onPick: (theme: StyleTheme) => void;
  onClose: () => void;
}) {
  const locale = useLocale();
  const tPrompt = useTranslations("studio.prompt");
  const tGen = useTranslations("infinity.generate");
  const tc = useTranslations("common");
  const localizeMoodStyle = (styleName: string) =>
    displayStyleLabel(styleName, {
      translate: (key) => (tGen.has(key) ? tGen(key) : undefined),
    });
  const suggestions = useMemo(() => {
    const themes = getStyleThemeCategory(category).themes;
    const seed = seedThemeId
      ? themes.find((theme) => theme.id === seedThemeId)
      : undefined;
    const rest = pickRandomStyles(
      seed ? themes.filter((theme) => theme.id !== seed.id) : themes,
      seed ? 2 : 3,
      seed ? 2 : 3,
    );
    return seed ? [seed, ...rest] : rest;
  }, [category, seedThemeId]);

  return (
    <div className="w-full rounded-3xl border border-border/50 bg-background p-2 shadow-sm dark:bg-card">
      <div className="mb-2 flex items-center gap-1 ">
        <div className="flex min-w-0 flex-1 items-center gap-0.5">
          {PROMPT_CATEGORIES.map(({ id, Icon }) => {
            const selected = id === category;
            const meta = STYLE_THEME_CATEGORIES.find((item) => item.id === id)!;
            return (
              <button
                key={id}
                type="button"
                aria-label={localizeStyleText(meta.label, locale)}
                aria-pressed={selected}
                onClick={() => onCategoryChange(id)}
                className={cn(
                  "flex size-8 items-center justify-center rounded-full transition-colors",
                  selected
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                )}
              >
                <Icon className="size-4 stroke-[1.5]" />
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-label={tPrompt("closeStyles")}
          onClick={onClose}
          className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
        >
          <X className="size-4 stroke-[1.5]" />
          <span className="sr-only">{tc("close")}</span>
        </button>
      </div>

      <div className="flex flex-col">
        {suggestions.map((item) => {
          const text = localizeStyleText(item.text, locale);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onPick(item)}
              className="flex w-full items-start gap-3 rounded-2xl px-2.5 py-3 text-left transition-colors hover:bg-muted/40"
            >
              <span className="min-w-0 flex-1 text-[13px] leading-relaxed text-muted-foreground line-clamp-3">
                {text}
              </span>
              <span className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/60 bg-background px-2.5 py-1 text-[12px] font-normal text-foreground">
                <ScrollText className="size-3.5 stroke-[1.5] text-muted-foreground" />
                {localizeMoodStyle(item.style)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export {
  StudioPromptStylesDropdown,
  StudioPromptSkillsMenu,
} from "@/components/studio/studio-prompt-styles-dropdown";
