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

  return {
    message:
      typeof root.message === "string" && root.message.trim()
        ? root.message.trim()
        : "Уточните пару деталей — и соберу карусель.",
    suggestions: Array.isArray(root.suggestions)
      ? root.suggestions
          .filter((s): s is string => typeof s === "string" && Boolean(s.trim()))
          .map((s) => s.trim())
          .slice(0, 8)
      : [],
    questions: Array.isArray(root.questions)
      ? root.questions
          .filter((q): q is string => typeof q === "string" && Boolean(q.trim()))
          .map((q) => q.trim())
          .slice(0, 6)
      : [],
    readyToGenerate: Boolean(root.ready_to_generate),
  };
}
