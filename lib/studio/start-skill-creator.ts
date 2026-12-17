"use client";

import { createEmptyCanvas } from "@/actions/canvas";
import { stashStudioIntent } from "@/lib/studio/pending-intent";

/** Open editor chat with Skill Creator mode for personal style authoring. */
export async function startSkillCreatorChat(opts: {
  title: string;
  language?: string;
}): Promise<{ success: true; canvasId: string } | { success: false; error: string }> {
  const created = await createEmptyCanvas({
    title: opts.title.slice(0, 72),
    isPublic: false,
  });
  if (created.success === false) {
    return { success: false, error: created.error };
  }

  stashStudioIntent({
    type: "generate",
    canvasId: created.id,
    topic: "",
    title: opts.title.slice(0, 72),
    slidesCount: 6,
    styleName: null,
    language: opts.language?.trim() || "ru",
    brand: null,
    flow: "chat",
    thinking: false,
    mode: "skill-creator",
  });

  return { success: true, canvasId: created.id };
}
