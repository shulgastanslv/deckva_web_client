import type { GenerationEntitlement } from "@/lib/studio/generations";
import type { RatioKey } from "@/lib/types";

export type GenerateCarouselInput = {
  userId: string;
  topic: string;
  styleName?: string | null;
  slidesCount?: number;
  language?: string;
  brand?: string | null;
  /** Kept for studio create flows that still pass handle. */
  handle?: string;
  aspectRatio?: RatioKey;
};

export type GenerateSlideContent = {
  mode?: string;
  heading?: string;
  about?: string;
  imageUrl?: string | null;
  imagePrompt?: string;
  arenaQueries?: string[];
};

export type GenerateCarouselContent = {
  meta?: {
    title?: string;
    brand?: string;
    style?: string;
    language?: string;
    palette?: Record<string, string>;
    fonts?: Record<string, string>;
    sizes?: Record<string, number>;
  };
  slides?: GenerateSlideContent[];
};

export type GenerateCarouselResult = {
  runId: string;
  topic: string;
  title: string;
  style: string;
  language: string;
  brand: string | null;
  content: GenerateCarouselContent;
  slidesContent: GenerateSlideContent[];
  /** Local FS paths from AI server — usually unusable remotely. */
  slidePaths: string[];
  entitlement: GenerationEntitlement;
};

export type AiModelInfo = {
  modelId: string;
  displayName: string;
  tier: "economy" | "standard" | "premium";
  openRouterSlug: string;
  enabled: boolean;
};

export type OutlineSlide = {
  role: string;
  heading: string;
  body: string;
};

export type CarouselOutline = {
  sourceUrl: string;
  sourceTitle: string;
  topic: string;
  title: string;
  summary: string;
  slides: OutlineSlide[];
  caption: string;
  hashtags: string[];
  cta: string;
  seedText: string;
  modelId?: string;
};
