import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";

export type CanvasListItemRow = {
  id: string;
  title: string;
  isPublic: boolean;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
  trashedAt: string | null;
  sizeBytes: number | null;
};

export async function listCanvasesForUser(input: {
  userId: string;
  take: number;
  scope: "active" | "trashed";
}): Promise<CanvasListItemRow[]> {
  const trashed = input.scope === "trashed";
  const rows = await prisma.canvas.findMany({
    where: {
      userId: input.userId,
      trashedAt: trashed ? { not: null } : null,
      blockedAt: trashed ? undefined : null,
    },
    orderBy: trashed
      ? [{ trashedAt: "desc" }]
      : [{ pinned: "desc" }, { updatedAt: "desc" }],
    take: input.take,
    select: {
      id: true,
      title: true,
      isPublic: true,
      pinned: true,
      createdAt: true,
      updatedAt: true,
      trashedAt: true,
    },
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    isPublic: row.isPublic,
    pinned: row.pinned,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    trashedAt: row.trashedAt?.toISOString() ?? null,
    sizeBytes: null,
  }));
}

export async function getOwnedCanvas(userId: string, id: string) {
  return prisma.canvas.findFirst({
    where: {
      id,
      userId,
      trashedAt: null,
      blockedAt: null,
    },
    select: {
      id: true,
      title: true,
      isPublic: true,
      canvasJSON: true,
      userId: true,
      user: { select: { name: true } },
    },
  });
}

export async function createCanvasForUser(input: {
  userId: string;
  title: string;
  isPublic: boolean;
  canvasJSON: Prisma.InputJsonValue;
}) {
  return prisma.canvas.create({
    data: {
      title: input.title,
      isPublic: input.isPublic,
      canvasJSON: input.canvasJSON,
      userId: input.userId,
    },
    select: { id: true, title: true, isPublic: true },
  });
}

export async function getReadableCanvasJson(userId: string, id: string) {
  return prisma.canvas.findFirst({
    where: {
      id,
      OR: [{ userId }, { isPublic: true, trashedAt: null }],
    },
    select: { id: true, canvasJSON: true },
  });
}

export async function updateOwnedCanvas(
  userId: string,
  id: string,
  data: Prisma.CanvasUpdateManyMutationInput,
) {
  return prisma.canvas.updateMany({
    where: { id, userId, trashedAt: null },
    data,
  });
}

export async function trashOwnedCanvas(userId: string, id: string) {
  return prisma.canvas.updateMany({
    where: { id, userId, trashedAt: null },
    data: { trashedAt: new Date(), pinned: false },
  });
}

export async function restoreOwnedCanvas(userId: string, id: string) {
  return prisma.canvas.updateMany({
    where: { id, userId, trashedAt: { not: null } },
    data: { trashedAt: null },
  });
}

export async function deleteTrashedCanvas(userId: string, id: string) {
  return prisma.canvas.deleteMany({
    where: { id, userId, trashedAt: { not: null } },
  });
}

export async function emptyTrashForUser(userId: string) {
  return prisma.canvas.deleteMany({
    where: { userId, trashedAt: { not: null } },
  });
}

export async function setOwnedCanvasPinned(
  userId: string,
  id: string,
  pinned: boolean,
) {
  return prisma.canvas.updateMany({
    where: { id, userId, trashedAt: null },
    data: { pinned },
  });
}

export async function getPublicCanvasMetaRow(id: string) {
  return prisma.canvas.findFirst({
    where: {
      id,
      isPublic: true,
      trashedAt: null,
    },
    select: {
      id: true,
      title: true,
      user: { select: { name: true } },
    },
  });
}

export async function getRemixableCanvas(userId: string, id: string) {
  return prisma.canvas.findFirst({
    where: {
      id,
      trashedAt: null,
      OR: [{ userId }, { isPublic: true }],
    },
    select: {
      id: true,
      title: true,
      canvasJSON: true,
      userId: true,
      user: { select: { name: true } },
    },
  });
}

export async function createRemixCanvasForUser(input: {
  userId: string;
  title: string;
  canvasJSON: Prisma.InputJsonValue;
}) {
  return prisma.canvas.create({
    data: {
      title: input.title,
      isPublic: false,
      canvasJSON: input.canvasJSON,
      userId: input.userId,
    },
    select: { id: true, title: true },
  });
}
