import { MEDIA_FOLDER_MAX_PER_USER } from "@/lib/assets/media-folder-schema";
import { prisma } from "@/lib/prisma";

export async function listMediaFoldersForUser(userId: string) {
  const rows = await prisma.mediaFolder.findMany({
    where: { userId, trashedAt: null },
    orderBy: { updatedAt: "desc" },
    take: MEDIA_FOLDER_MAX_PER_USER,
    select: {
      id: true,
      name: true,
      parentId: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { assets: { where: { trashedAt: null } } } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    parentId: row.parentId,
    assetCount: row._count.assets,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}
