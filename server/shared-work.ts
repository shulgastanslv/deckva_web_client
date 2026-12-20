import { cache } from "react";

import type { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { parsePublicWorkItems, visiblePublicWorkItems } from "@/lib/studio/public-feed";

// The public page and every image request must see the same guest view, even for the owner.
export const shareableWork = {
  moderationStatus: "APPROVED",
  removedAt: null,
  itemCount: { gt: 0 },
  user: { bannedAt: null },
  AND: [
    { OR: [{ canvasId: null }, { canvas: { trashedAt: null, blockedAt: null } }] },
    { OR: [{ canvasId: null }, { layout: { not: "carousel" } }, { canvas: { isPublic: true } }] },
    { OR: [{ assetId: null }, { asset: { isPublic: true, trashedAt: null } }] },
  ],
} satisfies Prisma.PublicWorkWhereInput;

export const getSharedWork = cache(async (id: string) => {
  if (!id || id.length > 80) return null;
  return prisma.publicWork.findFirst({
    where: { ...shareableWork, id },
    select: {
      id: true,
      kind: true,
      title: true,
      description: true,
      itemCount: true,
      user: { select: { name: true } },
    },
  });
});

export async function getSharedPreview(id: string, index: number) {
  if (!id || id.length > 80 || !Number.isSafeInteger(index) || index < 0) return null;
  const work = await prisma.publicWork.findFirst({
    where: { ...shareableWork, id, itemCount: { gt: index } },
    select: { items: true },
  });
  if (!work) return null;
  const visible = visiblePublicWorkItems(parsePublicWorkItems(work.items));
  return visible[index]?.previewDataUrl ?? null;
}
