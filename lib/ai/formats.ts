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
  return format === AgentFormat.Presentation ? 8 : 6;
}

export function formatFromBuiltinSlash(
  slash: string | null | undefined,
): AgentFormat {
  return parseAgentFormat(slash, AgentFormat.Auto);
}
