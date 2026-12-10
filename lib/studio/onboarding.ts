export const ONBOARDING_BLOCK_KEY = "deckva.onboarding.blocking";

export const ONBOARDING_USE_CASES = [
  { id: "personal", labelKey: "useCase.personal", hintKey: null },
  { id: "work", labelKey: "useCase.work", hintKey: null },
  { id: "education", labelKey: "useCase.education", hintKey: "useCase.educationHint" },
] as const;

export const ONBOARDING_ORG_SIZES = [
  { id: "just_me", labelKey: "orgSize.justMe" },
  { id: "2_10", labelKey: "orgSize.s2_10" },
  { id: "11_50", labelKey: "orgSize.s11_50" },
  { id: "51_500", labelKey: "orgSize.s51_500" },
  { id: "501_5000", labelKey: "orgSize.s501_5000" },
  { id: "5001_plus", labelKey: "orgSize.s5001" },
] as const;

export const ONBOARDING_SOURCES = [
  { id: "twitter", labelKey: "source.twitter" },
  { id: "linkedin", labelKey: "source.linkedin" },
  { id: "instagram", labelKey: "source.instagram" },
  { id: "tiktok", labelKey: "source.tiktok" },
  { id: "youtube", labelKey: "source.youtube" },
  { id: "google", labelKey: "source.google" },
  { id: "ai_tool", labelKey: "source.aiTool" },
  { id: "newsletter", labelKey: "source.newsletter" },
  { id: "friend", labelKey: "source.friend" },
  { id: "event", labelKey: "source.event" },
  { id: "other", labelKey: "source.other" },
] as const;

export type OnboardingUseCaseId = (typeof ONBOARDING_USE_CASES)[number]["id"];
export type OnboardingOrgSizeId = (typeof ONBOARDING_ORG_SIZES)[number]["id"];
export type OnboardingSourceId = (typeof ONBOARDING_SOURCES)[number]["id"];

export function isOnboardingUseCase(value: string): value is OnboardingUseCaseId {
  return ONBOARDING_USE_CASES.some((item) => item.id === value);
}

export function isOnboardingOrgSize(value: string): value is OnboardingOrgSizeId {
  return ONBOARDING_ORG_SIZES.some((item) => item.id === value);
}

export function isOnboardingSource(value: string): value is OnboardingSourceId {
  return ONBOARDING_SOURCES.some((item) => item.id === value);
}

export function setOnboardingBlocking(blocking: boolean) {
  if (typeof window === "undefined") return;
  try {
    if (blocking) window.sessionStorage.setItem(ONBOARDING_BLOCK_KEY, "1");
    else window.sessionStorage.removeItem(ONBOARDING_BLOCK_KEY);
  } catch {
    // ignore
  }
}

export function isOnboardingBlocking(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(ONBOARDING_BLOCK_KEY) === "1";
  } catch {
    return false;
  }
}
