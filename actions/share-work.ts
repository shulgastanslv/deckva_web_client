"use server";

import { z } from "zod";

import { requireUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { shareableWork } from "@/server/shared-work";

const targetSchema = z.object({
  source: z.enum(["work", "canvas", "asset"]),
  id: z.string().min(1).max(80),
});

export type ShareTarget = z.infer<typeof targetSchema>;

// Resolve an existing publication. Sharing never changes the visibility of a draft.
export async function resolveShareTarget(input: ShareTarget) {
  const userId = await requireUserId();
  const parsed = targetSchema.safeParse(input);
  if (!userId || !parsed.success) return null;

  const { source, id } = parsed.data;
  const target = source === "work"
    ? { id }
    : source === "asset"
      ? { userId, assetId: id, layout: "asset" }
      : { userId, canvasId: id, layout: "carousel" };

  return prisma.publicWork.findFirst({
    where: { ...shareableWork, ...target },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true },
  });
}
