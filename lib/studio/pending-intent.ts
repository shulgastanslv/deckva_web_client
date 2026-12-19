import { SessionStorageKey } from "@/lib/keys";

export type StudioGenerateFlow = "chat" | "direct";
export type StudioChatMode = "generate" | "skill-creator";

export type StudioGenerateIntent = {
  type: "generate";
  canvasId: string;
  topic: string;
  title: string;
  slidesCount: number;
  styleName: string | null;
  language: string;
  brand: string | null;
  /** Opt-in brand kit for POST /brand/apply after generate. */
  brandKitId?: string | null;
  questions?: string[];
  /** chat = analyze/clarify first, reveal canvas after generate. */
  flow?: StudioGenerateFlow;
  /** When false, skip clarifying questions and go to generate consent. */
  thinking?: boolean;
  /** Skip AI questions and generate immediately. */
  skipQuestions?: boolean;
  /** skill-creator opens chat with Skill Creator chip (no carousel analyze). */
  mode?: StudioChatMode;
  /** Prefill personal style as active slash command. */
  personalStyleId?: string | null;
  /** Prefill builtin slash command (image | video | carousel). */
  builtinSlash?: string | null;
};

const KEY = SessionStorageKey.studioGenerateIntent;

export function stashStudioIntent(intent: StudioGenerateIntent): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(intent));
  } catch {
    /* ignore quota */
  }
}

export function peekStudioIntent(): StudioGenerateIntent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    const row = parsed as Partial<StudioGenerateIntent>;
    if (row.type !== "generate") return null;
    if (typeof row.canvasId !== "string" || !row.canvasId.trim()) return null;

    const mode = row.mode === "skill-creator" ? "skill-creator" : "generate";
    const topic =
      typeof row.topic === "string" ? row.topic.trim() : "";
    const styleName =
      typeof row.styleName === "string" && row.styleName.trim()
        ? row.styleName.trim()
        : null;
    const personalStyleId =
      typeof row.personalStyleId === "string" && row.personalStyleId.trim()
        ? row.personalStyleId.trim()
        : null;
    const builtinSlash =
      typeof row.builtinSlash === "string" && row.builtinSlash.trim()
        ? row.builtinSlash.trim()
        : null;
    // Allow empty topic for skill-creator or style/command-prefill chats.
    if (
      mode === "generate" &&
      topic.length < 2 &&
      !styleName &&
      !personalStyleId &&
      !builtinSlash
    ) {
      return null;
    }

    return {
      type: "generate",
      canvasId: row.canvasId,
      topic,
      title:
        typeof row.title === "string" && row.title.trim()
          ? row.title.trim()
          : topic.slice(0, 64) || "Chat",
      slidesCount:
        typeof row.slidesCount === "number" && row.slidesCount >= 1
          ? Math.min(20, row.slidesCount)
          : 6,
      styleName,
      language:
        typeof row.language === "string" && row.language.trim()
          ? row.language.trim()
          : "ru",
      brand:
        typeof row.brand === "string" && row.brand.trim()
          ? row.brand.trim()
          : null,
      brandKitId:
        typeof row.brandKitId === "string" && row.brandKitId.trim()
          ? row.brandKitId.trim()
          : null,
      questions: Array.isArray(row.questions)
        ? row.questions
            .filter((q): q is string => typeof q === "string" && Boolean(q.trim()))
            .map((q) => q.trim())
            .slice(0, 12)
        : [],
      flow: row.flow === "direct" ? "direct" : "chat",
      thinking: row.thinking !== false,
      skipQuestions: row.skipQuestions === true,
      mode,
      personalStyleId,
      builtinSlash,
    };
  } catch {
    return null;
  }
}

export function clearStudioIntent(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
