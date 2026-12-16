import {
  loadGoogleFont,
  normalizeFontFamily,
  SUGGESTED_FONTS,
} from "@/lib/fonts/google-fonts";

function collectFromStyles(styles: unknown, into: Set<string>): void {
  if (!styles || typeof styles !== "object") return;
  for (const line of Object.values(styles as Record<string, unknown>)) {
    if (!line || typeof line !== "object") continue;
    for (const char of Object.values(line as Record<string, unknown>)) {
      if (!char || typeof char !== "object") continue;
      const family = (char as { fontFamily?: unknown }).fontFamily;
      if (typeof family === "string" && family.trim()) {
        into.add(normalizeFontFamily(family));
      }
    }
  }
}

/** Collect unique font families from Fabric/infinity object JSON. */
export function collectFontFamiliesFromObjects(
  objects: unknown[] | undefined | null,
): string[] {
  const families = new Set<string>();
  if (!Array.isArray(objects)) return [];

  for (const raw of objects) {
    if (!raw || typeof raw !== "object") continue;
    const obj = raw as Record<string, unknown>;
    if (typeof obj.fontFamily === "string" && obj.fontFamily.trim()) {
      families.add(normalizeFontFamily(obj.fontFamily));
    }
    collectFromStyles(obj.styles, families);
  }

  return Array.from(families);
}

export function collectFontFamiliesFromDocument(doc: {
  objects?: unknown[];
}): string[] {
  return collectFontFamiliesFromObjects(doc.objects);
}

/** Load every family referenced by the document (Google CSS + document.fonts). */
export async function preloadDocumentFonts(doc: {
  objects?: unknown[];
}): Promise<string[]> {
  const families = collectFontFamiliesFromDocument(doc);
  if (families.length === 0) return [];
  await Promise.all(families.map((family) => loadGoogleFont(family)));
  return families;
}

/** Warm carousel-facing faces while generation is still running. */
export async function preloadSuggestedCarouselFonts(): Promise<void> {
  await Promise.all(
    SUGGESTED_FONTS.map((family) => loadGoogleFont(family)),
  );
}
