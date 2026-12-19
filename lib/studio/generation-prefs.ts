import { LocalStorageKey } from "@/lib/keys";

const KEY = LocalStorageKey.generationPrefs;

export type GenerationPrefs = {
  defaultSkillId: string | null;
  slidesCount: number;
  brandHandle: string | null;
  askChangeEachGen: boolean;
  themeId: string | null;
  styleName: string | null;
};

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

export function readGenerationPrefs(): GenerationPrefs {
  if (typeof window === "undefined") return { ...DEFAULTS };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<GenerationPrefs>;
    return {
      defaultSkillId:
        typeof parsed.defaultSkillId === "string" && parsed.defaultSkillId
          ? parsed.defaultSkillId
          : null,
      slidesCount: clampSlides(
        typeof parsed.slidesCount === "number" ? parsed.slidesCount : 6,
      ),
      brandHandle:
        typeof parsed.brandHandle === "string" && parsed.brandHandle.trim()
          ? parsed.brandHandle.trim().slice(0, 80)
          : null,
      askChangeEachGen:
        typeof parsed.askChangeEachGen === "boolean"
          ? parsed.askChangeEachGen
          : true,
      themeId:
        typeof parsed.themeId === "string" && parsed.themeId.trim()
          ? parsed.themeId.trim()
          : null,
      styleName:
        typeof parsed.styleName === "string" && parsed.styleName.trim()
          ? parsed.styleName.trim()
          : null,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function writeGenerationPrefs(patch: Partial<GenerationPrefs>) {
  if (typeof window === "undefined") return readGenerationPrefs();
  const next: GenerationPrefs = {
    ...readGenerationPrefs(),
    ...patch,
  };
  if (patch.slidesCount != null) next.slidesCount = clampSlides(patch.slidesCount);
  if (patch.brandHandle != null) {
    const value = patch.brandHandle.trim();
    next.brandHandle = value ? value.slice(0, 80) : null;
  }
  window.localStorage.setItem(KEY, JSON.stringify(next));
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
