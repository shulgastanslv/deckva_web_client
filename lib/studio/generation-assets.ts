import { prisma } from "@/lib/prisma";

const REFERENCE_TAG = "reference";

export async function splitGenerationAssets(
  userId: string,
  assetIds: string[],
): Promise<{ assets: string[]; references: string[] }> {
  const ids = assetIds.map((id) => id.trim()).filter(Boolean).slice(0, 8);
  if (ids.length === 0) return { assets: [], references: [] };

  const rows = await prisma.mediaAsset.findMany({
    where: { userId, id: { in: ids } },
    select: { id: true, dataUrl: true, tags: true },
  });
  const byId = new Map(rows.map((row) => [row.id, row]));
  const assets: string[] = [];
  const references: string[] = [];
  for (const id of ids) {
    const row = byId.get(id);
    const url = row?.dataUrl?.trim();
    if (!url) continue;
    if (row?.tags?.includes(REFERENCE_TAG)) references.push(url);
    else assets.push(url);
  }
  return {
    assets: assets.slice(0, 8),
    references: references.slice(0, 8),
  };
}
