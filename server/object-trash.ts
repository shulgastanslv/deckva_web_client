import type { Prisma } from "@/lib/generated/prisma/client";
import {
  canvasObjectsOf,
  diffRemovedCanvasObjects,
  presentCanvasObjectKeys,
} from "@/lib/studio/canvas-object-trash";
import { prisma } from "@/lib/prisma";

export async function syncCanvasObjectTrash(input: {
  userId: string;
  canvasId: string;
  previousJSON: unknown;
  nextJSON: unknown;
}) {
  const removed = diffRemovedCanvasObjects(input.previousJSON, input.nextJSON);
  const present = presentCanvasObjectKeys(input.nextJSON);

  if (present.length > 0) {
    await prisma.canvasTrashObject.deleteMany({
      where: {
        userId: input.userId,
        canvasId: input.canvasId,
        objectKey: { in: present },
      },
    });
  }

  if (removed.length === 0) return;

  await prisma.$transaction(
    removed.map((item) =>
      prisma.canvasTrashObject.upsert({
        where: {
          canvasId_objectKey: {
            canvasId: input.canvasId,
            objectKey: item.objectKey,
          },
        },
        create: {
          userId: input.userId,
          canvasId: input.canvasId,
          objectKey: item.objectKey,
          label: item.label,
          kind: item.kind,
          payload: item.payload as Prisma.InputJsonValue,
        },
        update: {
          label: item.label,
          kind: item.kind,
          payload: item.payload as Prisma.InputJsonValue,
          trashedAt: new Date(),
        },
      }),
    ),
  );
}

export async function listTrashedCanvasObjects(userId: string) {
  const rows = await prisma.canvasTrashObject.findMany({
    where: { userId },
    orderBy: { trashedAt: "desc" },
    take: 200,
    select: {
      id: true,
      label: true,
      kind: true,
      trashedAt: true,
      canvasId: true,
      canvas: { select: { title: true, trashedAt: true } },
    },
  });
  return rows.map((row) => ({
    id: row.id,
    label: row.label,
    kind: row.kind,
    canvasId: row.canvasId,
    canvasTitle: row.canvas.title,
    canvasTrashed: Boolean(row.canvas.trashedAt),
    trashedAt: row.trashedAt.toISOString(),
  }));
}

export async function restoreTrashedCanvasObject(userId: string, id: string) {
  const row = await prisma.canvasTrashObject.findFirst({
    where: { id, userId },
    include: {
      canvas: { select: { id: true, canvasJSON: true, trashedAt: true, userId: true } },
    },
  });
  if (!row || row.canvas.userId !== userId) return false;

  const payload = row.payload;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return false;
  }

  const doc =
    row.canvas.canvasJSON &&
    typeof row.canvas.canvasJSON === "object" &&
    !Array.isArray(row.canvas.canvasJSON)
      ? { ...(row.canvas.canvasJSON as Record<string, unknown>) }
      : { format: "infinity", version: 1, objects: [] };

  const objects = canvasObjectsOf(doc);
  const already = presentCanvasObjectKeys({ objects }).includes(row.objectKey);

  const nextObjects = already
    ? objects
    : [...objects, payload as Record<string, unknown>];

  await prisma.$transaction([
    prisma.canvas.update({
      where: { id: row.canvas.id },
      data: {
        trashedAt: null,
        canvasJSON: { ...doc, objects: nextObjects } as Prisma.InputJsonValue,
      },
    }),
    prisma.canvasTrashObject.delete({ where: { id: row.id } }),
  ]);
  return true;
}

export async function deleteTrashedCanvasObject(userId: string, id: string) {
  const result = await prisma.canvasTrashObject.deleteMany({
    where: { id, userId },
  });
  return result.count > 0;
}
