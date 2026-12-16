import {
  normalizeDocument,
  type DocumentMeta,
  type ProjectPalette,
} from "@/lib/infinity/document-meta";
import { hexToHsl } from "@/lib/color/palette";
import type { FabricCanvasJSON } from "@/lib/types";

/** Stable style chips shown on community template preview (Gamma-like). */
export const TEMPLATE_STYLE_TAGS = [
  "Elegant",
  "Minimal",
  "Bold",
  "Visual",
  "Warm and friendly",
  "Cool and calm",
  "Vintage",
  "Modern",
  "Playful",
  "Professional",
] as const;

export type TemplateStyleTag = (typeof TEMPLATE_STYLE_TAGS)[number];

export type TemplateTraits = {
  styles: TemplateStyleTag[];
  palette: string[];
  /** Role-aware lines, e.g. "Playfair Display titles", "Inter body". */
  fonts: string[];
  /** Short “best for” bullets inferred from category + copy. */
  bestFor: string[];
};

const SERIF_HINT =
  /\b(serif|playfair|georgia|garamond|times|libre baskerville|merriweather|lora|cormorant|eb garamond|source serif|noto serif|pt serif|spectral|fraunces|bodoni|didot|caslon)\b/i;

const CATEGORY_BEST_FOR: Record<string, string[]> = {
  Food: [
    "food and travel guides",
    "restaurant and hospitality pitches",
    "lifestyle brand storytelling",
  ],
  Travel: [
    "destination and tourism stories",
    "food and travel guides",
    "lifestyle brand storytelling",
  ],
  Marketing: [
    "campaign and launch decks",
    "brand storytelling",
    "social content systems",
  ],
  Business: [
    "company overviews",
    "client and partner pitches",
    "internal updates",
  ],
  Startup: [
    "pitch and narrative decks",
    "product launches",
    "founder storytelling",
  ],
  Sales: ["sales one-pagers", "offer walkthroughs", "outreach carousels"],
  Product: [
    "feature explainers",
    "product updates",
    "roadmap storytelling",
  ],
  SaaS: ["product demos", "onboarding carousels", "feature launches"],
  Tech: ["technical explainers", "product deep-dives", "dev storytelling"],
  AI: ["AI product stories", "tool explainers", "thought-leadership carousels"],
  Design: [
    "portfolio and case studies",
    "visual brand stories",
    "creative process carousels",
  ],
  Creative: [
    "creative portfolios",
    "mood and concept boards",
    "brand storytelling",
  ],
  Branding: [
    "brand systems",
    "identity reveals",
    "visual guidelines carousels",
  ],
  Content: ["content series", "editorial carousels", "topic deep-dives"],
  Copywriting: [
    "copy frameworks",
    "hook libraries",
    "writing tip carousels",
  ],
  "Social media": [
    "social content systems",
    "platform playbooks",
    "creator templates",
  ],
  Threads: ["Threads carousels", "thread-style storytelling", "creator tips"],
  Instagram: [
    "Instagram carousels",
    "feed and story systems",
    "creator templates",
  ],
  "Personal brand": [
    "personal storytelling",
    "authority carousels",
    "creator intros",
  ],
  Creator: [
    "creator brand stories",
    "audience growth tips",
    "personal offers",
  ],
  Education: ["lessons and explainers", "course teasers", "how-to series"],
  "How-to": ["step-by-step guides", "tutorials", "practical tip carousels"],
  Career: ["career advice", "job-search tips", "portfolio stories"],
  Freelance: ["freelance offers", "client tips", "service pitches"],
  Finance: ["money explainers", "budget tips", "finance storytelling"],
  Investing: ["investing explainers", "market primers", "portfolio stories"],
  Health: ["wellness tips", "health explainers", "habit carousels"],
  Fitness: ["workout tips", "training plans", "fitness storytelling"],
  Lifestyle: [
    "lifestyle brand storytelling",
    "editorial carousels",
    "personal essays",
  ],
  Personal: ["personal stories", "journaling carousels", "life updates"],
  Fashion: ["lookbooks", "style guides", "brand drops"],
  Beauty: ["beauty routines", "product stories", "look guides"],
  Parenting: ["parenting tips", "family routines", "kid-friendly guides"],
  Productivity: ["systems and habits", "workflow tips", "focus playbooks"],
  Mindset: ["mindset prompts", "reflection carousels", "coaching tips"],
  News: ["news explainers", "briefings", "current-events recaps"],
  Events: ["event recaps", "agenda carousels", "invitation stories"],
  Community: ["community updates", "member stories", "group playbooks"],
  Other: ["general storytelling", "multi-purpose carousels", "quick updates"],
};

function readDocument(canvasJSON: unknown): {
  document: DocumentMeta;
  hasSnapshot: boolean;
} {
  if (!canvasJSON || typeof canvasJSON !== "object") {
    return { document: normalizeDocument(null), hasSnapshot: false };
  }
  const snapshot = (canvasJSON as { snapshot?: unknown }).snapshot;
  return {
    document: normalizeDocument(snapshot),
    hasSnapshot: Boolean(snapshot && typeof snapshot === "object"),
  };
}

function normalizeHex(value: string): string | null {
  const raw = value.trim();
  if (!raw || raw.startsWith("rgb") || raw.startsWith("hsl") || raw === "transparent") {
    return null;
  }
  let hex = raw.startsWith("#") ? raw.slice(1) : raw;
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-f]{6}$/i.test(hex)) return null;
  return `#${hex.toLowerCase()}`;
}

function paletteColors(palette: ProjectPalette): string[] {
  const out: string[] = [];
  for (const slot of ["background", "card", "accent", "text"] as const) {
    const hex = normalizeHex(palette[slot]);
    if (!hex) continue;
    if (out.some((c) => c.toLowerCase() === hex)) continue;
    out.push(hex);
  }
  return out;
}

function collectObjectColors(value: unknown, counts: Map<string, number>): void {
  if (Array.isArray(value)) {
    for (const item of value) collectObjectColors(item, counts);
    return;
  }
  if (!value || typeof value !== "object") return;
  const node = value as Record<string, unknown>;
  for (const key of ["fill", "stroke", "backgroundColor", "background"] as const) {
    const raw = node[key];
    if (typeof raw !== "string") continue;
    const hex = normalizeHex(raw);
    if (!hex) continue;
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
  }
  if (Array.isArray(node.objects)) collectObjectColors(node.objects, counts);
}

function colorsFromSlides(slides: FabricCanvasJSON[]): string[] {
  const counts = new Map<string, number>();
  for (const slide of slides) {
    if (typeof slide.background === "string") {
      const hex = normalizeHex(slide.background);
      if (hex) counts.set(hex, (counts.get(hex) ?? 0) + 3);
    }
    collectObjectColors(slide.objects ?? [], counts);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([hex]) => hex)
    .slice(0, 4);
}

function isSerifFamily(family: string): boolean {
  return SERIF_HINT.test(family);
}

function fontRoleLine(family: string, role: "titles" | "body"): string {
  const kind = isSerifFamily(family) ? "Serif" : "Sans";
  const label = role === "titles" ? "titles" : "body";
  return `${kind} ${label}`;
}

function uniqueStrings(values: string[], max: number): string[] {
  const out: string[] = [];
  for (const value of values) {
    const trimmed = value.trim();
    if (!trimmed) continue;
    if (out.some((v) => v.toLowerCase() === trimmed.toLowerCase())) continue;
    out.push(trimmed);
    if (out.length >= max) break;
  }
  return out;
}

function inferStyles(input: {
  category: string | null;
  description: string | null;
  title: string | null;
  palette: string[];
}): TemplateStyleTag[] {
  const text = [input.title, input.category, input.description]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  const styles: TemplateStyleTag[] = [];
  const push = (tag: TemplateStyleTag) => {
    if (!styles.includes(tag)) styles.push(tag);
  };

  let avgS = 0;
  let avgL = 0;
  let avgH = 0;
  let warm = 0;
  for (const hex of input.palette) {
    try {
      const [h, s, l] = hexToHsl(hex);
      avgS += s;
      avgL += l;
      avgH += h;
      if ((h >= 0 && h <= 60) || h >= 330) warm += 1;
    } catch {
      // ignore bad colors
    }
  }
  const n = Math.max(1, input.palette.length);
  avgS /= n;
  avgL /= n;

  if (avgS < 18 && avgL > 45 && avgL < 85) push("Minimal");
  if (avgS > 45) push("Bold");
  if (warm >= Math.ceil(n / 2) || /warm|cozy|friendly|food|travel|lifestyle/.test(text)) {
    push("Warm and friendly");
  } else if (avgH > 160 && avgH < 260 && avgS > 20) {
    push("Cool and calm");
  }
  if (/elegant|luxury|editorial|magazine|serif|vintage|classic/.test(text)) {
    push("Elegant");
  }
  if (/vintage|retro|nostalg|old school/.test(text)) push("Vintage");
  if (/visual|photo|image|gallery|lookbook/.test(text) || input.palette.length >= 3) {
    push("Visual");
  }
  if (/playful|fun|bright|kids|creator/.test(text)) push("Playful");
  if (
    /business|saas|startup|finance|professional|corporate|product/.test(text) ||
    input.category === "Business" ||
    input.category === "SaaS"
  ) {
    push("Professional");
  }
  if (/modern|clean|minimal|tech|ai/.test(text)) push("Modern");

  if (styles.length === 0) {
    push(avgS > 35 ? "Bold" : "Modern");
    push("Visual");
  }

  return styles.slice(0, 4);
}

function inferBestFor(category: string | null, description: string | null): string[] {
  const fromCategory = category ? CATEGORY_BEST_FOR[category] : undefined;
  if (fromCategory?.length) return fromCategory.slice(0, 4);

  const text = `${category ?? ""} ${description ?? ""}`.toLowerCase();
  if (/food|restaurant|culinary|recipe/.test(text)) {
    return CATEGORY_BEST_FOR.Food!;
  }
  if (/travel|tourism|destination/.test(text)) {
    return CATEGORY_BEST_FOR.Travel!;
  }
  if (/market|campaign|brand/.test(text)) {
    return CATEGORY_BEST_FOR.Marketing!;
  }
  return CATEGORY_BEST_FOR.Other!;
}

/**
 * Derive Style / Color Palette / Fonts / Best for from document snapshot
 * (and optional slide JSON). Used by community template preview.
 */
export function deriveTemplateTraits(input: {
  title?: string | null;
  category?: string | null;
  description?: string | null;
  canvasJSON?: unknown;
  slides?: FabricCanvasJSON[];
}): TemplateTraits {
  const { document: doc, hasSnapshot } = readDocument(input.canvasJSON);
  const slides = input.slides ?? [];
  let palette = hasSnapshot ? paletteColors(doc.palette) : [];
  if (palette.length < 2 && slides.length > 0) {
    palette = uniqueStrings([...palette, ...colorsFromSlides(slides)], 4);
  }
  if (palette.length === 0) {
    palette = paletteColors(doc.palette);
  }

  const heading = doc.textStyles.heading.fontFamily.trim() || "Inter";
  const body = doc.textStyles.body.fontFamily.trim() || heading;
  const fonts = uniqueStrings(
    [fontRoleLine(heading, "titles"), fontRoleLine(body, "body")],
    2,
  );

  const styles = inferStyles({
    category: input.category ?? null,
    description: input.description ?? null,
    title: input.title ?? null,
    palette,
  });

  return {
    styles,
    palette,
    fonts,
    bestFor: inferBestFor(input.category ?? null, input.description ?? null),
  };
}
