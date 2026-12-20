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
