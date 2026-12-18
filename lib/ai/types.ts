export type GenerateCarouselInput = {
  topic: string;
  styleName?: string | null;
  slidesCount?: number;
  language?: string;
  brand?: string | null;
  /**
   * Brief answers from `/analyze` (positional or `field=value`).
   * Server merges these into the carousel brief.
   */
  answers?: string[];
  /**
   * Extra free-text rules mixed into the generate prompt.
   * Prefer `answers` for the structured brief.
   */
  questions?: string[];
  /** Image URLs / data-URLs baked into mode-A slides. */
  assets?: string[];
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
  /** Inline fabric.json from the AI response (preferred for remote AI). */
  fabricDoc: unknown | null;
  /** Local FS paths from the AI server (readable when co-located). */
  slidePaths: string[];
};
