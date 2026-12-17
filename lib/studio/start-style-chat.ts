"use client";

import { createEmptyCanvas } from "@/actions/canvas";
import { stashStudioIntent } from "@/lib/studio/pending-intent";

/** Open editor chat with a catalog / personal style pre-selected. */
export async function startStyleApplyChat(opts: {
  title: string;
  styleName?: string | null;
  personalStyleId?: string | null;
  builtinSlash?: string | null;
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
    styleName: opts.styleName?.trim() || null,
    language: opts.language?.trim() || "ru",
    brand: null,
    flow: "chat",
    thinking: true,
    mode: "generate",
    personalStyleId: opts.personalStyleId?.trim() || null,
    builtinSlash: opts.builtinSlash?.trim() || null,
  });

  return { success: true, canvasId: created.id };
}
