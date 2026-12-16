"use client";

const FONTS_JSON_URL =
  "https://cdn.jsdelivr.net/gh/hasinhayder/google-fonts@latest/fonts.json";

/** Shown in the font picker “system” section. */
const SYSTEM_FONTS = [
  "Inter",
  "Arial",
  "Helvetica",
  "Georgia",
  "Times New Roman",
  "Courier New",
  "Verdana",
  "system-ui",
] as const;

/**
 * Faces that ship with the OS and never need Google CSS.
 * Inter is NOT here: studio UI loads it via next/font under a hashed family,
 * while Fabric writes `fontFamily: "Inter"` — canvas needs the real Google face.
 */
const NATIVE_SYSTEM_FONTS = [
  "Arial",
  "Helvetica",
  "Georgia",
  "Times New Roman",
  "Courier New",
  "Verdana",
  "system-ui",
] as const;

/** Curated faces with Cyrillic, offered as one-click carousel fonts. */
export const SUGGESTED_FONTS = [
  "Poppins",
  "Nunito",
  "Manrope",
  "Montserrat",
  "Rubik",
  "Inter",
  "Unbounded",
  "Playfair Display",
] as const;

const POPULAR_GOOGLE_FONTS = [
  "Roboto",
  "Open Sans",
  "Lato",
  "Montserrat",
  "Poppins",
  "Oswald",
  "Raleway",
  "Nunito",
  "Merriweather",
  "Playfair Display",
  "Source Sans 3",
  "PT Sans",
  "Ubuntu",
  "Rubik",
  "Work Sans",
  "Noto Sans",
  "Noto Serif",
  "DM Sans",
  "Space Grotesk",
  "Outfit",
] as const;

let fontsCache: string[] | null = null;
let fontsPromise: Promise<string[]> | null = null;
const loadedFamilies = new Set<string>();

export function getSystemFonts(): readonly string[] {
  return SYSTEM_FONTS;
}

export function getPopularGoogleFonts(): readonly string[] {
  return POPULAR_GOOGLE_FONTS;
}

export async function fetchGoogleFontFamilies(): Promise<string[]> {
  if (fontsCache) return fontsCache;
  if (fontsPromise) return fontsPromise;

  fontsPromise = (async () => {
    const res = await fetch(FONTS_JSON_URL);
    if (!res.ok) throw new Error(`Google Fonts list HTTP ${res.status}`);

    const data: unknown = await res.json();
    let families: string[] = [];

    if (Array.isArray(data)) {
      families = data.filter((x): x is string => typeof x === "string");
    } else if (data && typeof data === "object") {
      const record = data as Record<string, unknown>;
      if (Array.isArray(record.fonts)) {
        families = record.fonts.filter((x): x is string => typeof x === "string");
      } else if (Array.isArray(record.items)) {
        families = record.items
          .map((item) =>
            item && typeof item === "object"
              ? (item as { family?: unknown }).family
              : null,
          )
          .filter((x): x is string => typeof x === "string");
      }
    }

    families = Array.from(new Set(families)).sort((a, b) =>
      a.localeCompare(b, "en"),
    );
    fontsCache = families;
    return families;
  })().catch((err) => {
    fontsPromise = null;
    throw err;
  });

  return fontsPromise;
}

/** True when the family is a native OS face that should skip Google CSS. */
export function isNativeSystemFont(family: string): boolean {
  return NATIVE_SYSTEM_FONTS.includes(
    family as (typeof NATIVE_SYSTEM_FONTS)[number],
  );
}

/** Cyrillic sample so unicode-range faces actually fetch CYR glyphs (not only Latin). */
const FONT_LOAD_SAMPLE =
  "ABCabcАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюя";

/** Inject Google Fonts stylesheet and wait until the family is usable. */
export async function loadGoogleFont(family: string): Promise<void> {
  if (typeof document === "undefined") return;
  if (isNativeSystemFont(family)) return;

  const quoted = `"${family.replace(/"/g, "")}"`;
  if (
    loadedFamilies.has(family) &&
    (document.fonts.check(`16px ${quoted}`, "Ая") ||
      document.fonts.check(`16px ${quoted}`, "Aa"))
  ) {
    return;
  }
  const id = `gf-${family.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  let link = document.getElementById(id) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    const familyParam = encodeURIComponent(family).replace(/%20/g, "+");
    link.href = `https://fonts.googleapis.com/css2?family=${familyParam}:wght@400;500;600;700&display=swap`;
    const ready = new Promise<void>((resolve) => {
      link?.addEventListener("load", () => resolve(), { once: true });
      link?.addEventListener("error", () => resolve(), { once: true });
    });
    document.head.appendChild(link);
    await ready;
  }

  await Promise.all([
    document.fonts.load(`400 16px ${quoted}`, FONT_LOAD_SAMPLE),
    document.fonts.load(`500 16px ${quoted}`, FONT_LOAD_SAMPLE),
    document.fonts.load(`600 16px ${quoted}`, FONT_LOAD_SAMPLE),
    document.fonts.load(`700 16px ${quoted}`, FONT_LOAD_SAMPLE),
  ]).catch(() => undefined);
  await document.fonts.ready;
  // Prefer Cyrillic readiness; Latin-only faces still mark loaded so we don't loop.
  if (
    document.fonts.check(`16px ${quoted}`, "Ая") ||
    document.fonts.check(`16px ${quoted}`, "Aa")
  ) {
    loadedFamilies.add(family);
  }
}

export function normalizeFontFamily(raw: string | undefined | null): string {
  if (!raw) return "Inter";
  return raw
    .split(",")[0]
    ?.trim()
    .replace(/^['"]|['"]$/g, "") || "Inter";
}
