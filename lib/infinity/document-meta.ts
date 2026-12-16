/** Minimal document meta for infinity projects (no slide chrome). */

export type PaletteSlot = "background" | "text" | "accent" | "card";
export type TextStyleId = "heading" | "subtitle" | "body";

export interface TextStyleDef {
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  lineHeight: number;
  charSpacing?: number;
  fill?: string;
}

export interface ProjectPalette {
  background: string;
  text: string;
  accent: string;
  card: string;
}

export type DocumentPostPack = {
  caption: string;
  hashtags: string[];
  cta: string;
};

export interface DocumentMeta {
  palette: ProjectPalette;
  textStyles: Record<TextStyleId, TextStyleDef>;
  chrome: unknown[];
  postPack?: DocumentPostPack;
}

export const PALETTE_SLOTS: { id: PaletteSlot; label: string }[] = [
  { id: "background", label: "Background" },
  { id: "text", label: "Text" },
  { id: "accent", label: "Accent" },
  { id: "card", label: "Card" },
];

export const TEXT_STYLES: { id: TextStyleId; label: string }[] = [
  { id: "heading", label: "Heading" },
  { id: "subtitle", label: "Subtitle" },
  { id: "body", label: "Body" },
];

export function defaultDocument(): DocumentMeta {
  return {
    palette: {
      background: "#ffffff",
      text: "#0f172a",
      accent: "#3b82f6",
      card: "#f1f5f9",
    },
    textStyles: {
      heading: {
        fontFamily: "Inter",
        fontSize: 80,
        fontWeight: "bold",
        lineHeight: 0.8,
      },
      subtitle: {
        fontFamily: "Inter",
        fontSize: 40,
        fontWeight: "400",
        lineHeight: 0.8,
      },
      body: {
        fontFamily: "Inter",
        fontSize: 28,
        fontWeight: "400",
        lineHeight: 0.8,
      },
    },
    chrome: [],
  };
}

export function normalizeDocument(value: unknown): DocumentMeta {
  if (!value || typeof value !== "object") return defaultDocument();
  const base = defaultDocument();
  const record = value as Partial<DocumentMeta>;
  return {
    ...base,
    palette: { ...base.palette, ...(record.palette ?? {}) },
    textStyles: { ...base.textStyles, ...(record.textStyles ?? {}) },
    chrome: Array.isArray(record.chrome) ? record.chrome : [],
    ...(record.postPack ? { postPack: record.postPack } : {}),
  };
}

/** Legacy slide painter — identity on infinity documents. */
export function paintSlide<T>(slide: T, _slot?: string, _color?: string): T {
  return slide;
}
