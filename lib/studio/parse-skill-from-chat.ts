import {
  PersonalStyleKind,
  type PersonalStyleKind as PersonalStyleKindT,
} from "@/lib/studio/chat-types";

/** Derive a personal style draft from a free-form chat message. */
export function parseSkillFromChat(text: string): {
  name: string;
  prompt: string;
  kind: PersonalStyleKindT;
  description: string | null;
} {
  const prompt = text.trim();
  const lines = prompt
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const first = lines[0] ?? prompt;
  const name = first.replace(/^#+\s*/, "").slice(0, 80) || "Untitled style";
  const description =
    lines.length > 1 ? lines.slice(1).join(" ").slice(0, 400) : null;

  const low = prompt.toLowerCase();
  let kind: PersonalStyleKindT = PersonalStyleKind.Carousel;
  if (
    /\b(video|видео|motion|reel|клип)\b/i.test(low) ||
    low.includes("видео")
  ) {
    kind = PersonalStyleKind.Video;
  } else if (
    /\b(image|картинк|фото|poster|баннер|banner)\b/i.test(low) ||
    low.includes("картин")
  ) {
    kind = PersonalStyleKind.Image;
  }

  return { name, prompt, kind, description };
}
