import { getCookie, setCookie, removeCookie } from "@/lib/cookies";
import { STUDIO_RATIO_KEYS, type RatioKey } from "@/lib/types";

export const GENERATE_DRAFT_COOKIE = "deckva.generateDraft";

export type GenerateDraft = {
  topic?: string;
  language: string;
  aspectRatio: RatioKey;
  slidesCount: number;
  handle: string;
  showHandle: boolean;
  modelId?: string;
  useBrandKit: boolean;
  isPublic?: boolean;
};

const PROMPT_LANGUAGES = new Set(["ru", "en", "be"]);

function asRatio(value: unknown): RatioKey | null {
  return typeof value === "string" &&
    (STUDIO_RATIO_KEYS as readonly string[]).includes(value)
    ? (value as RatioKey)
    : null;
}

export function readGenerateDraft(): GenerateDraft | null {
  const raw = getCookie(GENERATE_DRAFT_COOKIE);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const language =
      typeof parsed.language === "string" && PROMPT_LANGUAGES.has(parsed.language)
        ? parsed.language
        : null;
    const aspectRatio = asRatio(parsed.aspectRatio);
    const slidesCount =
      typeof parsed.slidesCount === "number"
        ? Math.min(20, Math.max(1, Math.round(parsed.slidesCount)))
        : null;
    const handle = typeof parsed.handle === "string" ? parsed.handle : null;
    if (!language || !aspectRatio || slidesCount == null || handle == null) {
      return null;
    }
    return {
      topic:
        typeof parsed.topic === "string"
          ? parsed.topic.slice(0, 1800)
          : undefined,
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

export function writeGenerateDraft(draft: GenerateDraft): void {
  setCookie(
    GENERATE_DRAFT_COOKIE,
    JSON.stringify({
      ...draft,
      topic: draft.topic?.slice(0, 1800),
    }),
  );
}

export function clearGenerateDraft(): void {
  removeCookie(GENERATE_DRAFT_COOKIE);
}
