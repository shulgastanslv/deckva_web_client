export type StudioGenerateFlow = "chat" | "direct";

export type StudioGenerateIntent = {
  type: "generate";
  canvasId: string;
  topic: string;
  title: string;
  slidesCount: number;
  styleName: string | null;
  language: string;
  brand: string | null;
  questions?: string[];
  /** chat = analyze/clarify first, reveal canvas after generate. */
  flow?: StudioGenerateFlow;
  /** When false, skip clarifying questions and go to generate consent. */
  thinking?: boolean;
};

const KEY = "deckva_studio_generate_intent";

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
    if (typeof row.topic !== "string" || row.topic.trim().length < 2) return null;
    return {
      type: "generate",
      canvasId: row.canvasId,
      topic: row.topic,
      title: typeof row.title === "string" ? row.title : row.topic.slice(0, 64),
      slidesCount:
        typeof row.slidesCount === "number" && row.slidesCount >= 1
          ? Math.min(20, row.slidesCount)
          : 6,
      styleName:
        typeof row.styleName === "string" && row.styleName.trim()
          ? row.styleName.trim()
          : null,
      language:
        typeof row.language === "string" && row.language.trim()
          ? row.language.trim()
          : "ru",
      brand:
        typeof row.brand === "string" && row.brand.trim()
          ? row.brand.trim()
          : null,
      questions: Array.isArray(row.questions)
        ? row.questions
            .filter((q): q is string => typeof q === "string" && Boolean(q.trim()))
            .map((q) => q.trim())
            .slice(0, 12)
        : [],
      flow: row.flow === "direct" ? "direct" : "chat",
      thinking: row.thinking !== false,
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
