export type GenerateCarouselInput = {
  topic: string;
  styleName?: string | null;
  slidesCount?: number;
  language?: string;
  brand?: string | null;
  /** Clarifying answers / rules mixed into the AI prompt. */
  questions?: string[];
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
  /** Local FS paths from the AI server (readable when co-located). */
  slidePaths: string[];
};
