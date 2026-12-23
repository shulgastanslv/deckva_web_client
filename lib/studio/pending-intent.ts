import { SessionStorageKey } from "@/lib/keys";
import {
  browserSessionStorage,
  readStorage,
  writeStorage,
} from "@/lib/storage/read";
import { studioGenerateIntentSchema } from "@/schemas/storage";
import type { z } from "zod";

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
  /** Public work used as the style source. Slides are not copied into assets. */
  publicWorkId?: string | null;
  format?: string | null;
};

const KEY = SessionStorageKey.studioGenerateIntent;

function normalizeIntent(
  row: z.infer<typeof studioGenerateIntentSchema>,
): StudioGenerateIntent | null {
  const mode = row.mode === "skill-creator" ? "skill-creator" : "generate";
  const topic = row.topic.trim();
  const styleName = row.styleName?.trim() ? row.styleName.trim() : null;
  const personalStyleId = row.personalStyleId?.trim()
    ? row.personalStyleId.trim()
    : null;
  const builtinSlash = row.builtinSlash?.trim() ? row.builtinSlash.trim() : null;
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
    title: row.title?.trim() ? row.title.trim() : topic.slice(0, 64) || "Chat",
    slidesCount:
      typeof row.slidesCount === "number" && row.slidesCount >= 1
        ? Math.min(20, row.slidesCount)
        : 6,
    styleName,
    language: row.language?.trim() ? row.language.trim() : "ru",
    brand: row.brand?.trim() ? row.brand.trim() : null,
    brandKitId: row.brandKitId?.trim() ? row.brandKitId.trim() : null,
    questions: (row.questions ?? [])
      .filter((q) => Boolean(q.trim()))
      .map((q) => q.trim())
      .slice(0, 12),
    flow: row.flow === "direct" ? "direct" : "chat",
    thinking: row.thinking !== false,
    skipQuestions: row.skipQuestions === true,
    mode,
    personalStyleId,
    builtinSlash,
    publicWorkId: row.publicWorkId?.trim() ? row.publicWorkId.trim() : null,
    format: row.format?.trim() ? row.format.trim() : null,
  };
}

export function stashStudioIntent(intent: StudioGenerateIntent): void {
  writeStorage(browserSessionStorage(), KEY, intent);
}

export function peekStudioIntent(): StudioGenerateIntent | null {
  const parsed = readStorage(
    browserSessionStorage(),
    KEY,
    studioGenerateIntentSchema.nullable(),
    null,
  );
  if (!parsed) return null;
  return normalizeIntent(parsed);
}

export function clearStudioIntent(): void {
  const storage = browserSessionStorage();
  if (!storage) return;
  try {
    storage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
