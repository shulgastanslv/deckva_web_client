/** Design formats supported by deckva_ai `/agent/*` and `/analyze`. */

export const AgentFormat = {
  Auto: "auto",
  Carousel: "carousel",
  Text: "text",
  Ad: "ad",
  Reel: "reel",
  Presentation: "presentation",
  Image: "image",
  Video: "video",
} as const;

export type AgentFormat = (typeof AgentFormat)[keyof typeof AgentFormat];

export const AGENT_FORMATS = [
  AgentFormat.Auto,
  AgentFormat.Carousel,
  AgentFormat.Text,
  AgentFormat.Ad,
  AgentFormat.Reel,
  AgentFormat.Presentation,
  AgentFormat.Image,
  AgentFormat.Video,
] as const;

const FORMAT_SET = new Set<string>(AGENT_FORMATS);

export function isAgentFormat(value: unknown): value is AgentFormat {
  return typeof value === "string" && FORMAT_SET.has(value);
}

export function parseAgentFormat(
  value: unknown,
  fallback: AgentFormat = AgentFormat.Auto,
): AgentFormat {
  if (typeof value !== "string") return fallback;
  const next = value.trim().toLowerCase();
  return isAgentFormat(next) ? next : fallback;
}

/** Formats that still go through clarifying questions before generation. */
export function formatUsesBrief(format: AgentFormat): boolean {
  return (
    format === AgentFormat.Auto ||
    format === AgentFormat.Carousel ||
    format === AgentFormat.Presentation ||
    format === AgentFormat.Ad ||
    format === AgentFormat.Text ||
    format === AgentFormat.Reel
  );
}

/** Image / video / reel ask the agent to actually render media. */
export function formatGeneratesMedia(format: AgentFormat): boolean {
  return (
    format === AgentFormat.Image ||
    format === AgentFormat.Video ||
    format === AgentFormat.Reel
  );
}

export function defaultSlidesCount(format: AgentFormat): number {
  if (format === AgentFormat.Presentation) return 8;
  if (
    format === AgentFormat.Image ||
    format === AgentFormat.Video ||
    format === AgentFormat.Ad ||
    format === AgentFormat.Text ||
    format === AgentFormat.Reel
  ) {
    return 1;
  }
  return 6;
}

/** Canvas size used for placeholders before the generator returns real frames. */
export function formatFrameSize(format: AgentFormat): {
  width: number;
  height: number;
} {
  if (format === AgentFormat.Presentation) {
    return { width: 1920, height: 1080 };
  }
  if (format === AgentFormat.Ad) {
    return { width: 1080, height: 1080 };
  }
  if (format === AgentFormat.Reel || format === AgentFormat.Video) {
    return { width: 1080, height: 1920 };
  }
  if (format === AgentFormat.Image) {
    return { width: 1080, height: 1440 };
  }
  return { width: 1080, height: 1350 };
}

export function formatAspectClass(format: AgentFormat): string {
  if (format === AgentFormat.Presentation) return "aspect-video";
  if (format === AgentFormat.Ad) return "aspect-square";
  if (format === AgentFormat.Reel || format === AgentFormat.Video) {
    return "aspect-[9/16]";
  }
  if (format === AgentFormat.Image) return "aspect-[3/4]";
  return "aspect-[4/5]";
}

export function formatBusyLabelKey(format: AgentFormat): string {
  if (format === AgentFormat.Presentation) return "busyPresentation";
  if (format === AgentFormat.Ad) return "busyAd";
  if (format === AgentFormat.Reel) return "busyReel";
  if (format === AgentFormat.Text) return "busyText";
  if (format === AgentFormat.Image) return "busyImages";
  if (format === AgentFormat.Video) return "busyVideo";
  if (format === AgentFormat.Auto) return "busyGenerate";
  return "busyCarousel";
}

export function formatTraceLabelKey(format: AgentFormat): string {
  if (format === AgentFormat.Presentation) return "traceGeneratePresentation";
  if (format === AgentFormat.Ad) return "traceGenerateAd";
  if (format === AgentFormat.Reel) return "traceGenerateReel";
  if (format === AgentFormat.Text) return "traceGenerateText";
  if (format === AgentFormat.Image) return "traceGenerateImage";
  if (format === AgentFormat.Video) return "traceGenerateVideo";
  if (format === AgentFormat.Auto) return "traceGenerateAuto";
  return "traceGenerate";
}

/** Visual formats and posts are built on the canvas. Auto and unknown stay in chat. */
/** Visual formats are built on the canvas. Auto and unknown stay in chat. */
export function formatPlacesOnCanvas(format: AgentFormat): boolean {
  return (
    format === AgentFormat.Carousel ||
    format === AgentFormat.Presentation ||
    format === AgentFormat.Ad ||
    format === AgentFormat.Text ||
    format === AgentFormat.Reel ||
    format === AgentFormat.Image ||
    format === AgentFormat.Video
  );
}

/** Carousel-like formats stay inside slide frames. Posts and ads sit on the canvas directly. */
export function formatUsesSlideFrames(format: AgentFormat): boolean {
  return (
    formatPlacesOnCanvas(format) &&
    format !== AgentFormat.Ad &&
    format !== AgentFormat.Text
  );
}

export function formatUsesCatalogStyles(format: AgentFormat): boolean {
  return (
    format === AgentFormat.Carousel ||
    format === AgentFormat.Presentation ||
    format === AgentFormat.Ad
  );
}

export function formatShowsSlideSkeletons(format: AgentFormat): boolean {
  return formatUsesSlideFrames(format);
}

export function formatFromBuiltinSlash(
  slash: string | null | undefined,
): AgentFormat {
  return parseAgentFormat(slash, AgentFormat.Auto);
}

/** Keep an explicit skill format. `auto` may follow the analyzer. */
export function lockRequestedFormat(
  requested: unknown,
  analyzed?: unknown,
): AgentFormat {
  const locked = parseAgentFormat(requested);
  if (locked !== AgentFormat.Auto) return locked;
  return parseAgentFormat(analyzed, AgentFormat.Auto);
}
