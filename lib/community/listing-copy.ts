import {
  COMMUNITY_CATEGORIES,
  type CommunityCategory,
} from "@/lib/community/categories";
import type { FabricCanvasJSON } from "@/lib/types";

const TEXT_TYPES = new Set([
  "text",
  "i-text",
  "textbox",
  "itext",
]);

const SKIP_ROLES = new Set([
  "handle",
  "swipe",
  "pageNumber",
  "page-number",
  "chrome",
]);

const CATEGORY_HINTS: Array<[CommunityCategory, RegExp]> = [
  ["AI", /\b(ai|ии|нейро|gpt|llm|machine learning)\b/i],
  ["Startup", /\b(startup|стартап|founder|фаундер)\b/i],
  ["Marketing", /\b(marketing|маркетинг|growth|воронк)\b/i],
  ["Sales", /\b(sales|продаж|outreach)\b/i],
  ["Design", /\b(design|дизайн|figma|ui|ux)\b/i],
  ["Branding", /\b(brand|бренд|identity)\b/i],
  ["Copywriting", /\b(copy|копирайт|headline|заголов)\b/i],
  ["Social media", /\b(social|соцсет|контент-план)\b/i],
  ["Threads", /\bthreads\b/i],
  ["Instagram", /\b(instagram|инстаграм|reels)\b/i],
  ["Education", /\b(learn|урок|обучен|tutorial|гайд)\b/i],
  ["How-to", /\b(how to|how-to|как сделать|пошаг)\b/i],
  ["Career", /\b(career|карьер|резюме|job)\b/i],
  ["Freelance", /\b(freelance|фриланс|клиент)\b/i],
  ["Finance", /\b(finance|финанс|бюджет|money|деньг)\b/i],
  ["Investing", /\b(invest|инвест|портфел)\b/i],
  ["Health", /\b(health|здоров)\b/i],
  ["Fitness", /\b(fitness|тренир|workout)\b/i],
  ["Travel", /\b(travel|путешеств|trip)\b/i],
  ["Food", /\b(food|рецепт|еда|кухн)\b/i],
  ["Productivity", /\b(productiv|продуктив|habit|привыч)\b/i],
  ["Mindset", /\b(mindset|мышлен|habit)\b/i],
  ["Tech", /\b(tech|технолог|software|разработ)\b/i],
  ["Product", /\b(product|продукт)\b/i],
  ["SaaS", /\bsaas\b/i],
  ["Business", /\b(business|бизнес)\b/i],
];

function walkText(objects: unknown[], out: string[]): void {
  for (const raw of objects) {
    if (!raw || typeof raw !== "object") continue;
    const obj = raw as {
      type?: string;
      text?: string;
      swibpRole?: string;
      objects?: unknown[];
    };
    const type = String(obj.type ?? "").toLowerCase();
    const role = typeof obj.swibpRole === "string" ? obj.swibpRole : "";
    if (
      TEXT_TYPES.has(type) &&
      typeof obj.text === "string" &&
      !SKIP_ROLES.has(role)
    ) {
      const text = obj.text.replace(/\s+/g, " ").trim();
      if (text) out.push(text);
    }
    if (Array.isArray(obj.objects)) walkText(obj.objects, out);
  }
}

/** First meaningful text line from a Fabric slide JSON. */
export function primaryTextFromSlide(canvasJSON: FabricCanvasJSON | null | undefined): string {
  if (!canvasJSON || !Array.isArray(canvasJSON.objects)) return "";
  const texts: string[] = [];
  walkText(canvasJSON.objects, texts);
  return texts[0] ?? "";
}

/** Suggest a community description from the live carousel. */
export function suggestListingCopy(input: {
  title: string;
  slides: Array<{ canvasJSON: FabricCanvasJSON }>;
}): { description: string } {
  const title = input.title.trim();
  const lines = input.slides
    .map((slide) => primaryTextFromSlide(slide.canvasJSON))
    .map((line) => line.trim())
    .filter(Boolean);

  const unique: string[] = [];
  for (const line of lines) {
    if (unique.some((u) => u.toLowerCase() === line.toLowerCase())) continue;
    unique.push(line);
    if (unique.length >= 6) break;
  }

  const description =
    unique.find((line) => line.toLowerCase() !== title.toLowerCase())?.slice(0, 280) ??
    unique[0]?.slice(0, 280) ??
    title.slice(0, 280);

  return { description };
}

/** Best-effort category from the title and slide copy. */
export function guessCommunityCategory(text: string): CommunityCategory | null {
  const source = text.trim();
  if (!source) return null;
  for (const [category, pattern] of CATEGORY_HINTS) {
    if (pattern.test(source)) return category;
  }
  if ((COMMUNITY_CATEGORIES as readonly string[]).includes("Other")) return "Other";
  return null;
}
