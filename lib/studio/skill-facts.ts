import type { ChatCommand } from "@/lib/studio/chat-commands";
import { clipPipelineTopic } from "@/lib/studio/generation-pipeline";

export type SkillFacts = {
  slidesCount: number | null;
  brandHandle: string | null;
  styleName: string | null;
  extras: string[];
};

const SLIDES_RE =
  /(?:slides?(?:\s*count)?|слайд(?:ов|а|ы|ов)?|слайдаў)\s*[:=]?\s*(\d{1,2})|(\d{1,2})\s*(?:slides?|слайд(?:ов|а|ы)?)/i;
const BRAND_RE =
  /(?:brand(?:\s*handle)?|бренд|брэнд|handle)\s*[:=]\s*@?([^\n,;]+)/i;
const STYLE_RE = /(?:style(?:\s*name)?|стиль|стыль)\s*[:=]\s*(s_[a-z0-9_]+|[a-z][a-z0-9_-]{1,40})/i;
const LABELED_RE =
  /^(?:topic|тема|аудитория|audience|offer|оффер|tone|тон|goal|цель)\s*[:=]\s*(.+)$/i;

function clampSlides(value: number): number | null {
  if (!Number.isFinite(value)) return null;
  const next = Math.round(value);
  if (next < 2 || next > 20) return null;
  return next;
}

export function extractSkillFacts(prompt: string | null | undefined): SkillFacts {
  const text = prompt?.trim() ?? "";
  const extras: string[] = [];
  if (!text) {
    return { slidesCount: null, brandHandle: null, styleName: null, extras };
  }

  const slidesMatch = text.match(SLIDES_RE);
  const slidesRaw = slidesMatch?.[1] ?? slidesMatch?.[2];
  const slidesCount = slidesRaw ? clampSlides(Number(slidesRaw)) : null;

  const brandMatch = text.match(BRAND_RE);
  const brandHandle = brandMatch?.[1]?.trim().slice(0, 80) || null;

  const styleMatch = text.match(STYLE_RE);
  const styleName = styleMatch?.[1]?.trim() || null;

  for (const line of text.split(/\r?\n/)) {
    const labeled = line.trim().match(LABELED_RE);
    if (labeled?.[1]) extras.push(labeled[1].trim().slice(0, 240));
  }

  return { slidesCount, brandHandle, styleName, extras };
}

export function applySkillToTopic(
  topic: string,
  command: ChatCommand | null | undefined,
): string {
  const text = topic.trim();
  const template = command?.promptTemplate?.trim();
  if (!template) return text;
  const withTemplate = !text
    ? template
    : text.startsWith(template)
      ? text
      : `${template}\n\n${text}`;
  const facts = extractSkillFacts(template);
  const factLines = [
    facts.slidesCount != null ? `slides_count=${facts.slidesCount}` : "",
    facts.brandHandle ? `brand=${facts.brandHandle}` : "",
    facts.styleName ? `style=${facts.styleName}` : "",
    ...facts.extras.map((item) => `note=${item}`),
  ].filter(Boolean);
  if (factLines.length === 0) return withTemplate;
  const block = factLines.join("\n");
  return withTemplate.includes(block) ? withTemplate : `${withTemplate}\n\n${block}`;
}

/** Skill template + user topic, clipped to analyze/generate limits. */
export function pipelineTopicWithSkill(
  topic: string,
  command: ChatCommand | null | undefined,
) {
  return clipPipelineTopic(applySkillToTopic(topic, command));
}
