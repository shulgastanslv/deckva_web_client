import type { AiPalette } from "@/lib/ai/generate-palette";
import type { FabricCanvasJSON, RatioKey } from "@/lib/types";
import type { GenerationEntitlement } from "@/lib/studio/generations";

export type AiCoraMode = "fast" | "thinking";

export type AiModelInfo = {
  modelId: string;
  displayName: string;
  tier: "economy" | "standard" | "premium";
  openRouterSlug: string;
  enabled: boolean;
};

export type GenerateCarouselAttachment = {
  name: string;
  kind: "image" | "text";
  dataUrl?: string;
  text?: string;
  role?: "cover" | "slide";
};

export type GenerateCarouselBrandKit = {
  palette?: string[];
  fonts?: string[];
  voice?: string;
  logoAssetId?: string;
};

export type GenerateCarouselInput = {
  userId: string;
  topic: string;
  /** Optional long caption / seed appended to the topic for the LLM. */
  seedText?: string;
  aspectRatio?: RatioKey;
  slidesCount?: number;
  language?: string;
  handle?: string;
  /** When false, CORA omits handle chrome on slides. Default true. */
  showHandle?: boolean;
  cover?: string;
  /** Prompt skill → server carousel structure. */
  skillId?: string;
  /** Extra images / notes for CORA (cover still via `cover`). */
  attachments?: GenerateCarouselAttachment[];
  modelId?: string;
  mode?: AiCoraMode;
  /** Optional studio brand kit forwarded to CORA. */
  brandKit?: GenerateCarouselBrandKit;
};

export type CarouselPostPack = {
  caption: string;
  hashtags: string[];
  cta: string;
};

export type GenerateCarouselResult = {
  coraRunId: string;
  title: string;
  aspectRatio: RatioKey;
  width: number;
  height: number;
  slides: FabricCanvasJSON[];
  palette?: AiPalette;
  postPack?: CarouselPostPack;
  modelId: string;
  entitlement: GenerationEntitlement;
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
  modelId: string;
};

export type OutlineFromUrlInput = {
  url: string;
  language?: string;
  slidesCount?: number;
  modelId?: string;
};
