import { prisma } from "@/lib/prisma";
import { publicWorkStyleId } from "@/lib/studio/public-work-style";
import { toCatalogAiStyleId } from "@/lib/studio/style-keys";
import {
  parsePublicWorkItems,
  visiblePublicWorkItems,
} from "@/lib/studio/public-feed";

export type PublicWorkLook = {
  id: string;
  styleName: string | null;
  references: string[];
};

/** Resolve a public work into a catalog style, or slide references for Vision. */
export async function resolvePublicWorkLook(
  userId: string,
  publicWorkId: string,
): Promise<PublicWorkLook | null> {
  const id = publicWorkId.trim();
  if (!id) return null;
  const row = await prisma.publicWork.findFirst({
    where: {
      OR: [{ id }, { assetId: id }],
      AND: [
        { OR: [{ canvasId: null }, { canvas: { trashedAt: null } }] },
        {
          OR: [
            { userId },
            { moderationStatus: "APPROVED", removedAt: null },
          ],
        },
      ],
    },
    select: {
      id: true,
      style: true,
      details: true,
      coverDataUrl: true,
      items: true,
      userId: true,
    },
  });
  if (!row) return null;

  const styleName = publicWorkStyleId(row.style, row.details);
  if (styleName) {
    return { id: row.id, styleName, references: [] };
  }

  const items = parsePublicWorkItems(row.items);
  const shown =
    row.userId === userId ? items : visiblePublicWorkItems(items);
  const slides = (shown.length > 0 ? shown : items)
    .map((item) => item.previewDataUrl.trim())
    .filter((url) => url.startsWith("data:image/"))
    .slice(0, 6);
  if (slides.length === 0 && row.coverDataUrl.startsWith("data:image/")) {
    slides.push(row.coverDataUrl);
  }
  return { id: row.id, styleName: null, references: slides };
}

export function mergePublicWorkLook(input: {
  styleName: string | null | undefined;
  references: string[];
  look: PublicWorkLook | null;
}): { styleName: string | null; references: string[] } {
  const requested = toCatalogAiStyleId(input.styleName);
  const styleName = requested || input.look?.styleName || null;
  if (styleName) {
    return { styleName, references: [] };
  }
  const references = [
    ...(input.look?.references ?? []),
    ...input.references,
  ].filter(Boolean);
  return {
    styleName: null,
    references: [...new Set(references)].slice(0, 8),
  };
}
