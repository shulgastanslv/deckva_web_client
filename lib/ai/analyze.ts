import { fetchAiJson } from "@/lib/ai/client";
import { asRecord, asStringList } from "@/lib/ai/json";

export type AnalyzeTopicInput = {
  topic: string;
  language?: string;
  answers?: string[];
  styleName?: string | null;
};

export type AnalyzeBrief = {
  answers?: string[];
};

export type AnalyzeTopicResult = {
  message: string;
  suggestions: string[];
  /** Remaining question ids from `/analyze`. */
  questions: string[];
  /** Current question id from the model. */
  field: string | null;
  brief: AnalyzeBrief | null;
  readyToGenerate: boolean;
};

/** Call deckva_ai `POST /analyze` — server owns the clarifying queue. */
export async function analyzeTopicUpstream(
  input: AnalyzeTopicInput,
): Promise<AnalyzeTopicResult> {
  const topic = input.topic.trim();
  if (topic.length < 2) {
    throw new Error("Describe what you want to make");
  }

  const styleName = input.styleName?.trim() || null;
  const payload = await fetchAiJson(
    "/analyze",
    {
      topic,
      language: input.language?.trim() || "ru",
      answers: (input.answers ?? []).map((a) => a.trim()).filter(Boolean),
      ...(styleName ? { style_name: styleName } : {}),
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
