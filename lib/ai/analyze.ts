import { fetchAiJson } from "@/lib/ai/client";
import { clipAgentFiles, type AgentFile } from "@/lib/ai/files";
import { parseAgentFormat, type AgentFormat } from "@/lib/ai/formats";
import { asRecord, asStringList } from "@/lib/ai/json";

export type AnalyzeTopicInput = {
  topic: string;
  language?: string;
  answers?: string[];
  styleName?: string | null;
  assets?: string[];
  references?: string[];
  format?: AgentFormat;
  files?: AgentFile[];
};

export type AnalyzeBrief = {
  answers?: string[];
};

export type AnalyzeSuggestedFormat = {
  format: string;
  reason: string;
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
  language: string | null;
  format: AgentFormat;
  suggestedFormats: AnalyzeSuggestedFormat[];
};

function parseSuggestedFormats(value: unknown): AnalyzeSuggestedFormat[] {
  if (!Array.isArray(value)) return [];
  const items: AnalyzeSuggestedFormat[] = [];
  for (const entry of value) {
    const row = asRecord(entry);
    if (!row || typeof row.format !== "string" || !row.format.trim()) continue;
    items.push({
      format: row.format.trim(),
      reason: typeof row.reason === "string" ? row.reason.trim() : "",
    });
  }
  return items;
}

/** Call deckva_ai `POST /agent/analyze` — format, files, and clarifying queue. */
export async function analyzeTopicUpstream(
  input: AnalyzeTopicInput,
): Promise<AnalyzeTopicResult> {
  const topic = input.topic.trim();
  if (topic.length < 2) {
    throw new Error("Describe what you want to make");
  }

  const styleName = input.styleName?.trim() || null;
  const format = parseAgentFormat(input.format);
  const assets = (input.assets ?? []).map((a) => a.trim()).filter(Boolean).slice(0, 8);
  const references = (input.references ?? [])
    .map((a) => a.trim())
    .filter(Boolean)
    .slice(0, 8);
  const files = clipAgentFiles(input.files ?? []);

  const payload = await fetchAiJson(
    "/agent/analyze",
    {
      prompt: topic,
      language: input.language?.trim() || "ru",
      format,
      answers: (input.answers ?? []).map((a) => a.trim()).filter(Boolean),
      ...(styleName ? { style_name: styleName } : {}),
      ...(assets.length > 0 ? { assets } : {}),
      ...(references.length > 0 ? { references } : {}),
      ...(files.length > 0 ? { files } : {}),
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
    language:
      typeof root.language === "string" && root.language.trim()
        ? root.language.trim()
        : null,
    format: parseAgentFormat(root.format, format),
    suggestedFormats: parseSuggestedFormats(root.suggested_formats),
  };
}
