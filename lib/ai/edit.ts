"use server";

import { fetchAiJson } from "@/lib/ai/client";
import type { EditDocument, EditPatch } from "@/lib/ai/edit-document";

const TIMEOUT_MS = 120_000;

export async function editCarouselUpstream(input: {
  userId: string;
  instruction: string;
  language: string;
  document: EditDocument;
  modelId?: string;
}): Promise<EditPatch> {
  const payload = await fetchAiJson(
    "/cora/edit",
    {
      userId: input.userId,
      instruction: input.instruction.trim(),
      language: input.language,
      document: input.document,
      ...(input.modelId ? { modelId: input.modelId } : {}),
    },
    { timeoutMs: TIMEOUT_MS, label: "Carousel edit" },
  );
  return payload as EditPatch;
}
