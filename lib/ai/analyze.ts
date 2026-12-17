import { fetchAiJson } from "@/lib/ai/client";
import { asRecord, asStringList } from "@/lib/ai/json";

export type AnalyzeTopicInput = {
  topic: string;
  language?: string;
  answers?: string[];
};

export type AnalyzeBrief = {
  slides_count?: number | null;
  show_brand?: boolean | null;
  brand?: string | null;
  show_counter?: boolean | null;
  show_arrow?: boolean | null;
  arrow?: string | null;
  tone?: string | null;
};

export type AnalyzeTopicResult = {
  message: string;
  suggestions: string[];
  /** Remaining brief step ids from the server. */
  questions: string[];
  /** Current brief field id (slides_count | brand | counter | next | tone). */
  field: string | null;
  brief: AnalyzeBrief | null;
  readyToGenerate: boolean;
};

/** Call deckva_ai `POST /analyze` — server owns the brief queue. */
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

  const root = asRecord(payload) ?? {};
  const ready = Boolean(root.ready_to_generate);
  const suggestions = asStringList(root.suggestions);
  const questions = asStringList(root.questions);
  const field =
    typeof root.field === "string" && root.field.trim()
      ? root.field.trim()
      : null;
  const briefRaw = asRecord(root.brief);

  return {
    message:
      typeof root.message === "string" && root.message.trim()
        ? root.message.trim()
        : "",
    suggestions: ready ? [] : suggestions,
    questions: ready ? [] : questions,
    field: ready ? null : field,
    brief: briefRaw as AnalyzeBrief | null,
    readyToGenerate: ready,
  };
}
