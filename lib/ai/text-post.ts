import type { GenerateAssist, GenerateCarouselContent } from "@/lib/ai/types";

/** Assemble a social post from the generator payload for the chat thread. */
export function composeGeneratedTextPost(input: {
  title: string;
  content: GenerateCarouselContent;
  assist: GenerateAssist | null;
}): string {
  const lines: string[] = [];
  const headline = (
    input.content.hook ||
    input.content.headline ||
    input.content.title ||
    input.title
  ).trim();
  if (headline) lines.push(headline);

  const body = (
    input.content.primary ||
    input.content.body ||
    ""
  ).trim();
  if (body && body !== headline) lines.push(body);

  const cta = (input.content.cta || input.assist?.cta || "").trim();
  if (cta && !lines.includes(cta)) lines.push(cta);

  if (!body) {
    const caption = (
      input.assist?.caption ||
      input.content.caption ||
      ""
    ).trim();
    if (caption && !lines.includes(caption)) lines.push(caption);
  }

  const tags = (
    input.content.hashtags?.length
      ? input.content.hashtags
      : (input.assist?.hashtags ?? [])
  )
    .map((tag) => tag.trim())
    .filter(Boolean);
  if (tags.length > 0) lines.push(tags.join(" "));

  return lines.join("\n\n") || input.title.trim();
}
