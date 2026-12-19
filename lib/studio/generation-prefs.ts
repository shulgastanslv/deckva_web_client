import { LocalStorageKey } from "@/lib/keys";
import {
  browserLocalStorage,
  readStorage,
  writeStorage,
} from "@/lib/storage/read";
import {
  generationPrefsSchema,
  type GenerationPrefsParsed,
} from "@/schemas/storage";

const KEY = LocalStorageKey.generationPrefs;

export type GenerationPrefs = GenerationPrefsParsed;

const DEFAULTS: GenerationPrefs = {
  defaultSkillId: null,
  slidesCount: 6,
  brandHandle: null,
  askChangeEachGen: true,
  themeId: null,
  styleName: null,
};

function clampSlides(n: number) {
  if (!Number.isFinite(n)) return 6;
  return Math.max(1, Math.min(20, Math.round(n)));
}

function normalizePrefs(raw: GenerationPrefs): GenerationPrefs {
  const brand =
    typeof raw.brandHandle === "string" && raw.brandHandle.trim()
      ? raw.brandHandle.trim().slice(0, 80)
      : null;
  return {
    defaultSkillId: raw.defaultSkillId?.trim() ? raw.defaultSkillId.trim() : null,
    slidesCount: clampSlides(raw.slidesCount),
    brandHandle: brand,
    askChangeEachGen: raw.askChangeEachGen,
    themeId: raw.themeId?.trim() ? raw.themeId.trim() : null,
    styleName: raw.styleName?.trim() ? raw.styleName.trim() : null,
  };
}

export function readGenerationPrefs(): GenerationPrefs {
  const parsed = readStorage(
    browserLocalStorage(),
    KEY,
    generationPrefsSchema,
    DEFAULTS,
  );
  return normalizePrefs(parsed);
}

export function writeGenerationPrefs(patch: Partial<GenerationPrefs>) {
  const next = normalizePrefs({
    ...readGenerationPrefs(),
    ...patch,
  });
  writeStorage(browserLocalStorage(), KEY, next);
  return next;
}

export function parseSlidesCountAnswer(label: string): number | null {
  const match = label.match(/\b([1-9]|1[0-9]|20)\b/);
  if (!match) return null;
  return clampSlides(Number(match[1]));
}

export function isNoBrandAnswer(label: string): boolean {
  const low = label.trim().toLowerCase();
  return (
    low === "" ||
    low === "-" ||
    low === "none" ||
    low === "no" ||
    low === "no brand" ||
    low === "без бренда" ||
    low === "без бренду" ||
    low === "без брэнда" ||
    low === "без брэнду"
  );
}
