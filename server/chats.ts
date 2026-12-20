import { prisma } from "@/lib/prisma";

const sessionSelect = {
  id: true,
  title: true,
  updatedAt: true,
  createdAt: true,
  archivedAt: true,
} as const;

function mapSession(row: {
  id: string;
  title: string;
  updatedAt: Date;
  createdAt: Date;
  archivedAt: Date | null;
}) {
  return {
    id: row.id,
    title: row.title,
    updatedAt: row.updatedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    archivedAt: row.archivedAt?.toISOString() ?? null,
  };
}

export async function listChatSessionsForCanvas(canvasId: string) {
  const rows = await prisma.canvasChatSession.findMany({
    where: { canvasId, archivedAt: null },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      updatedAt: true,
      createdAt: true,
      archivedAt: true,
    },
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    updatedAt: row.updatedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    archivedAt: row.archivedAt?.toISOString() ?? null,
  }));
}

export async function findOwnedCanvas(canvasId: string, userId: string) {
  return prisma.canvas.findFirst({
    where: { id: canvasId, userId },
    select: { id: true },
  });
}

export async function listRecentChatSessionsForUser(input: {
  userId: string;
  take: number;
  cursor?: string;
  archived: boolean;
}) {
  const rows = await prisma.canvasChatSession.findMany({
    where: {
      canvas: { userId: input.userId, trashedAt: null },
      archivedAt: input.archived ? { not: null } : null,
    },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    take: input.take + 1,
    ...(input.cursor ? { cursor: { id: input.cursor }, skip: 1 } : {}),
    select: {
      id: true,
      title: true,
      updatedAt: true,
      createdAt: true,
      archivedAt: true,
      canvasId: true,
      canvas: { select: { title: true } },
    },
  });

  const page = rows.slice(0, input.take);
  const seen = new Set<string>();
  const sessions: Array<{
    id: string;
    title: string;
    updatedAt: string;
    createdAt: string;
    archivedAt: string | null;
    canvasId: string;
    canvasTitle: string;
  }> = [];
  for (const row of page) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    sessions.push({
      id: row.id,
      title: row.title,
      updatedAt: row.updatedAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
      archivedAt: row.archivedAt?.toISOString() ?? null,
      canvasId: row.canvasId,
      canvasTitle: row.canvas.title,
    });
  }

  return {
    sessions,
    nextCursor:
      rows.length > input.take ? (page[page.length - 1]?.id ?? null) : null,
  };
}

export async function createChatSessionForCanvas(input: {
  canvasId: string;
  title?: string;
}) {
  const row = await prisma.canvasChatSession.create({
    data: {
      canvasId: input.canvasId,
      title: input.title?.trim() || "New chat",
    },
    select: sessionSelect,
  });
  return mapSession(row);
}

export async function findOwnedChatSession(sessionId: string, userId: string) {
  return prisma.canvasChatSession.findFirst({
    where: { id: sessionId, canvas: { userId } },
    select: { id: true },
  });
}

export async function renameOwnedChatSession(sessionId: string, title: string) {
  const row = await prisma.canvasChatSession.update({
    where: { id: sessionId },
    data: { title },
    select: sessionSelect,
  });
  return mapSession(row);
}

export async function deleteOwnedChatSession(sessionId: string) {
  await prisma.canvasChatSession.delete({ where: { id: sessionId } });
}

export async function archiveOwnedChatSession(
  sessionId: string,
  archived: boolean,
) {
  const row = await prisma.canvasChatSession.update({
    where: { id: sessionId },
    data: { archivedAt: archived ? new Date() : null },
    select: sessionSelect,
  });
  return mapSession(row);
}

export async function findDuplicableChatSession(
  sessionId: string,
  userId: string,
) {
  return prisma.canvasChatSession.findFirst({
    where: { id: sessionId, canvas: { userId, trashedAt: null } },
    select: {
      id: true,
      title: true,
      canvasId: true,
      canvas: { select: { title: true } },
      messages: {
        orderBy: { createdAt: "asc" },
        select: { role: true, content: true, meta: true, createdAt: true },
      },
    },
  });
}

export async function duplicateChatSessionRow(
  source: NonNullable<Awaited<ReturnType<typeof findDuplicableChatSession>>>,
) {
  const copyTitle = `${source.title.trim() || "New chat"} copy`.slice(0, 120);
  const row = await prisma.canvasChatSession.create({
    data: {
      canvasId: source.canvasId,
      title: copyTitle,
      messages: {
        create: source.messages.map((message) => ({
          role: message.role,
          content: message.content,
          meta: message.meta ?? undefined,
          createdAt: message.createdAt,
        })),
      },
    },
    select: {
      id: true,
      title: true,
      updatedAt: true,
      createdAt: true,
      archivedAt: true,
      canvasId: true,
    },
  });

  return {
    id: row.id,
    title: row.title,
    updatedAt: row.updatedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    archivedAt: row.archivedAt?.toISOString() ?? null,
    canvasId: row.canvasId,
    canvasTitle: source.canvas.title,
  };
}

export async function findOwnedChatMessage(messageId: string, userId: string) {
  return prisma.canvasChatMessage.findFirst({
    where: {
      id: messageId,
      session: { canvas: { userId } },
    },
    select: {
      id: true,
      createdAt: true,
      sessionId: true,
    },
  });
}

export async function deleteChatMessageRows(input: {
  id: string;
  sessionId: string;
  createdAt: Date;
  andAfter: boolean;
}) {
  if (input.andAfter) {
    await prisma.canvasChatMessage.deleteMany({
      where: {
        sessionId: input.sessionId,
        createdAt: { gte: input.createdAt },
      },
    });
  } else {
    await prisma.canvasChatMessage.delete({ where: { id: input.id } });
  }

  await prisma.canvasChatSession.update({
    where: { id: input.sessionId },
    data: { updatedAt: new Date() },
  });
}

export async function listChatMessagesForSession(sessionId: string) {
  const rows = await prisma.canvasChatMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      role: true,
      content: true,
      meta: true,
      createdAt: true,
    },
  });

  return rows.map((row) => ({
    id: row.id,
    role: row.role,
    content: row.content,
    meta: row.meta,
    createdAt: row.createdAt.toISOString(),
  }));
}
