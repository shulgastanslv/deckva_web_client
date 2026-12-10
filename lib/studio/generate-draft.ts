import { getCookie, removeCookie } from "@/lib/cookies";
import { STUDIO_RATIO_KEYS, type RatioKey } from "@/lib/types";

/** Legacy cookie — cleared on read/write so the prompt never comes from cookies. */
const LEGACY_COOKIE = "deckva.generateDraft";
const STORAGE_KEY = "deckva.generateDraft";

export type GenerateDraft = {
  language: string;
  aspectRatio: RatioKey;
  slidesCount: number;
  handle: string;
  showHandle: boolean;
  modelId?: string;
  useBrandKit: boolean;
  isPublic?: boolean;
};

const PROMPT_LANGUAGES = new Set(["ru", "en"]);

function asRatio(value: unknown): RatioKey | null {
  return typeof value === "string" &&
    (STUDIO_RATIO_KEYS as readonly string[]).includes(value)
    ? (value as RatioKey)
    : null;
}

function parseDraft(raw: string): GenerateDraft | null {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const rawLanguage =
      typeof parsed.language === "string" ? parsed.language : null;
    // Legacy drafts used `be` — fold into Russian for generation.
    const language =
      rawLanguage && PROMPT_LANGUAGES.has(rawLanguage)
        ? rawLanguage
        : rawLanguage === "be"
          ? "ru"
          : null;
    const aspectRatio = asRatio(parsed.aspectRatio);
    const slidesCount =
      typeof parsed.slidesCount === "number"
        ? Math.min(10, Math.max(1, Math.round(parsed.slidesCount)))
        : null;
    const handle = typeof parsed.handle === "string" ? parsed.handle : null;
    if (!language || !aspectRatio || slidesCount == null || handle == null) {
      return null;
    }
    return {
      language,
      aspectRatio,
      slidesCount,
      handle,
      showHandle: parsed.showHandle !== false,
      modelId:
        typeof parsed.modelId === "string" && parsed.modelId.trim()
          ? parsed.modelId.trim()
          : undefined,
      useBrandKit: parsed.useBrandKit === true,
      isPublic: parsed.isPublic === true,
    };
  } catch {
    return null;
  }
}

function dropLegacyCookie() {
  removeCookie(LEGACY_COOKIE);
}

export function readGenerateDraft(): GenerateDraft | null {
  if (typeof window === "undefined") return null;

  try {
    const fromLs = localStorage.getItem(STORAGE_KEY);
    if (fromLs) {
      dropLegacyCookie();
      return parseDraft(fromLs);
    }
  } catch {
    // private mode / blocked storage
  }

  const fromCookie = getCookie(LEGACY_COOKIE);
  dropLegacyCookie();
  if (!fromCookie) return null;

  const draft = parseDraft(fromCookie);
  if (draft) writeGenerateDraft(draft);
  return draft;
}

export function writeGenerateDraft(draft: GenerateDraft): void {
  dropLegacyCookie();
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // ignore quota / private mode
  }
}

export function clearGenerateDraft(): void {
  dropLegacyCookie();
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
