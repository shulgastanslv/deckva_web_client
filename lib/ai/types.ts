import type { AgentFile } from "@/lib/ai/files";
import type { AgentFormat } from "@/lib/ai/formats";

export type GenerateCarouselInput = {
  topic: string;
  styleName?: string | null;
  slidesCount?: number;
  language?: string;
  brand?: string | null;
  /** Answers from `/analyze` (`field=value` or free text). */
  answers?: string[];
  /** Extra free-text rules mixed into the generate prompt. */
  questions?: string[];
  /** Image URLs / data-URLs baked into mode-A slides. */
  assets?: string[];
  /** Slide references for Vision. Ignored when `styleName` is a catalog style. */
  references?: string[];
  /** Selected slides or objects the follow-up must edit. */
  selection?: string | null;
  format?: AgentFormat;
  files?: AgentFile[];
  generateMedia?: boolean;
  imperfect?: boolean;
  aspectRatio?: string | null;
  duration?: number | null;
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
    format?: string;
  };
  slides?: GenerateSlideContent[];
  headline?: string;
  title?: string;
  hook?: string;
  body?: string;
  caption?: string;
  primary?: string;
  cta?: string;
  hashtags?: string[];
};

export type GenerateAssist = {
  caption: string;
  hashtags: string[];
  cta: string;
  hooks: string[];
};

export type GenerateMediaPayload = {
  kind: "image" | "video";
  jobId: string | null;
  status: string | null;
  images: Array<{ url?: string | null; b64_json?: string | null }>;
};

export type GenerateCarouselResult = {
  runId: string;
  topic: string;
  title: string;
  style: string;
  language: string;
  brand: string | null;
  format: AgentFormat;
  content: GenerateCarouselContent;
  slidesContent: GenerateSlideContent[];
  /** Inline fabric.json from the AI response (preferred for remote AI). */
  fabricDoc: unknown | null;
  /** Local FS paths from the AI server (readable when co-located). */
  slidePaths: string[];
  assist: GenerateAssist | null;
  media: GenerateMediaPayload | null;
};
