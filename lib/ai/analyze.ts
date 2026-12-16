import { fetchAiJson } from "@/lib/ai/client";

export type AnalyzeTopicInput = {
  topic: string;
  language?: string;
  answers?: string[];
};

export type AnalyzeTopicResult = {
  message: string;
  suggestions: string[];
  questions: string[];
  readyToGenerate: boolean;
};

/** Call deckva_ai `POST /analyze`. */
export async function analyzeTopicUpstream(
  input: AnalyzeTopicInput,
): Promise<AnalyzeTopicResult> {
  const topic = input.topic.trim();
  if (topic.length < 2) {
    throw new Error("Describe what you want to make");
  }

  const payload = await fetchAiJson(
    "/analyze",
    {
      topic,
      language: input.language?.trim() || "ru",
      answers: (input.answers ?? []).map((a) => a.trim()).filter(Boolean),
    },
    { timeoutMs: 90_000, label: "Topic analysis" },
  );

  const root =
    payload && typeof payload === "object"
      ? (payload as Record<string, unknown>)
      : {};

  const prior = (input.answers ?? [])
    .map((a) => a.trim())
    .filter(Boolean);
  const taken = new Set(prior.map((a) => a.toLowerCase()));
  const suggestions = Array.isArray(root.suggestions)
    ? root.suggestions
        .filter((s): s is string => typeof s === "string" && Boolean(s.trim()))
        .map((s) => s.trim())
        .filter((s) => !taken.has(s.toLowerCase()))
        .slice(0, 3)
    : [];
  const ready =
    Boolean(root.ready_to_generate) || prior.length >= 2 || suggestions.length === 0;

  return {
    message:
      typeof root.message === "string" && root.message.trim()
        ? root.message.trim()
        : ready
          ? "Можно собирать карусель."
          : "Уточните пару деталей — и соберу карусель.",
    suggestions: ready ? [] : suggestions,
    questions: [],
    readyToGenerate: ready,
  };
}
