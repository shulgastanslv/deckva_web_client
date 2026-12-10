"use server";

import { aiBaseUrl, fetchAiJson } from "@/lib/ai/client";
import type { CarouselOutline, OutlineFromUrlInput } from "@/lib/ai/types";

export { aiBaseUrl };

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function parseOutlinePayload(payload: unknown): CarouselOutline {
  if (!isRecord(payload)) throw new Error("Outline returned an empty response");

  const slidesRaw = Array.isArray(payload.slides) ? payload.slides : [];
  const slides = slidesRaw
    .filter(isRecord)
    .map((slide) => ({
      role: typeof slide.role === "string" ? slide.role : "point",
      heading: typeof slide.heading === "string" ? slide.heading : "",
      body: typeof slide.body === "string" ? slide.body : "",
    }))
    .filter((slide) => slide.heading.trim());

  if (slides.length === 0) throw new Error("Outline returned no slides");

  const hashtags = Array.isArray(payload.hashtags)
    ? payload.hashtags
        .filter((tag): tag is string => typeof tag === "string")
        .map((tag) => tag.trim().replace(/^#/, ""))
        .filter(Boolean)
    : [];

  return {
    sourceUrl:
      typeof payload.sourceUrl === "string" ? payload.sourceUrl : "",
    sourceTitle:
      typeof payload.sourceTitle === "string" ? payload.sourceTitle : "",
    topic: typeof payload.topic === "string" ? payload.topic.trim() : "",
    title: typeof payload.title === "string" ? payload.title.trim() : "",
    summary: typeof payload.summary === "string" ? payload.summary.trim() : "",
    slides,
    caption: typeof payload.caption === "string" ? payload.caption.trim() : "",
    hashtags,
    cta: typeof payload.cta === "string" ? payload.cta.trim() : "",
    seedText: typeof payload.seedText === "string" ? payload.seedText.trim() : "",
    modelId: typeof payload.modelId === "string" ? payload.modelId : "gemini-flash",
  };
}

/** Call CORA outline — auth/billing live in `actions/ai.ts`. */
export async function outlineFromUrlUpstream(
  input: OutlineFromUrlInput & { userId: string },
): Promise<CarouselOutline> {
  const url = input.url.trim();
  if (url.length < 8) throw new Error("Paste a full article URL");
  const userId = input.userId.trim();
  if (!userId) throw new Error("Sign in to continue");

  const payload = await fetchAiJson(
    "/cora/outline",
    {
      userId,
      url,
      language: input.language?.trim() || "en",
      slidesCount: Math.min(20, Math.max(1, input.slidesCount ?? 7)),
      ...(input.modelId?.trim() ? { modelId: input.modelId.trim() } : {}),
    },
    { timeoutMs: 120_000, label: "Article outline" },
  );

  return parseOutlinePayload(payload);
}
