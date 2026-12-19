"use server";

import { z } from "zod";

import { requireUserId } from "@/lib/auth/session";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

export type ChatSessionDto = {
  id: string;
  title: string;
  updatedAt: string;
  createdAt: string;
  archivedAt: string | null;
};

export type RecentChatSessionDto = ChatSessionDto & {
  canvasId: string;
  canvasTitle: string;
};

export type ChatMessageDto = {
  id: string;
  role: string;
  content: string;
  meta: unknown;
  createdAt: string;
};

async function assertCanvasOwner(canvasId: string, userId: string) {
  return prisma.canvas.findFirst({
    where: { id: canvasId, userId },
    select: { id: true },
  });
}

const canvasIdSchema = z.object({
  canvasId: z.string().trim().min(1),
});

const listRecentChatsSchema = z.object({
  take: z.number().int().min(1).max(80).default(24),
  cursor: z.string().trim().min(1).optional(),
  archived: z.boolean().optional().default(false),
});

/** Recent chat sessions across all of the user's canvases. */
export async function listRecentChats(
  input: z.input<typeof listRecentChatsSchema> = { take: 24 },
): Promise<
  ActionResult<{ sessions: RecentChatSessionDto[]; nextCursor: string | null }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = listRecentChatsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const take = parsed.data.take;
    const rows = await prisma.canvasChatSession.findMany({
      where: {
        canvas: { userId, trashedAt: null },
        archivedAt: parsed.data.archived ? { not: null } : null,
      },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      take: take + 1,
      ...(parsed.data.cursor
        ? { cursor: { id: parsed.data.cursor }, skip: 1 }
        : {}),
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

    const page = rows.slice(0, take);
    const seen = new Set<string>();
    const sessions: RecentChatSessionDto[] = [];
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
      success: true,
      sessions,
      nextCursor: rows.length > take ? (page[page.length - 1]?.id ?? null) : null,
    };
  } catch (err) {
    console.error("listRecentChats error:", err);
    return { success: false, error: messages.errors.loadCanvas };
  }
}

export async function listChatSessions(
  input: z.infer<typeof canvasIdSchema>,
): Promise<ActionResult<{ sessions: ChatSessionDto[] }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = canvasIdSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }
    const owned = await assertCanvasOwner(parsed.data.canvasId, userId);
    if (!owned) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const rows = await prisma.canvasChatSession.findMany({
      where: { canvasId: parsed.data.canvasId },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        updatedAt: true,
        createdAt: true,
        archivedAt: true,
      },
    });

    return {
      success: true,
      sessions: rows.map((row) => ({
        id: row.id,
        title: row.title,
        updatedAt: row.updatedAt.toISOString(),
        createdAt: row.createdAt.toISOString(),
        archivedAt: row.archivedAt?.toISOString() ?? null,
      })),
    };
  } catch (err) {
    console.error("listChatSessions error:", err);
    return { success: false, error: messages.errors.loadCanvas };
  }
}

const createSessionSchema = z.object({
  canvasId: z.string().trim().min(1),
  title: z.string().trim().min(1).max(120).optional(),
});

export async function createChatSession(
  input: z.infer<typeof createSessionSchema>,
): Promise<ActionResult<{ session: ChatSessionDto }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = createSessionSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }
    const owned = await assertCanvasOwner(parsed.data.canvasId, userId);
    if (!owned) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const row = await prisma.canvasChatSession.create({
      data: {
        canvasId: parsed.data.canvasId,
        title: parsed.data.title?.trim() || "New chat",
      },
      select: {
        id: true,
        title: true,
        updatedAt: true,
        createdAt: true,
        archivedAt: true,
      },
    });

    return {
      success: true,
      session: {
        id: row.id,
        title: row.title,
        updatedAt: row.updatedAt.toISOString(),
        createdAt: row.createdAt.toISOString(),
        archivedAt: row.archivedAt?.toISOString() ?? null,
      },
    };
  } catch (err) {
    console.error("createChatSession error:", err);
    return { success: false, error: messages.errors.saveCanvas };
  }
}

const listMessagesSchema = z.object({
  sessionId: z.string().trim().min(1),
});

const renameSessionSchema = z.object({
  sessionId: z.string().trim().min(1),
  title: z.string().trim().min(1).max(120),
});

export async function renameChatSession(
  input: z.infer<typeof renameSessionSchema>,
): Promise<ActionResult<{ session: ChatSessionDto }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = renameSessionSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.saveCanvas };
    }

    const owned = await prisma.canvasChatSession.findFirst({
      where: { id: parsed.data.sessionId, canvas: { userId } },
      select: { id: true },
    });
    if (!owned) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const row = await prisma.canvasChatSession.update({
      where: { id: owned.id },
      data: { title: parsed.data.title },
      select: {
        id: true,
        title: true,
        updatedAt: true,
        createdAt: true,
        archivedAt: true,
      },
    });

    return {
      success: true,
      session: {
        id: row.id,
        title: row.title,
        updatedAt: row.updatedAt.toISOString(),
        createdAt: row.createdAt.toISOString(),
        archivedAt: row.archivedAt?.toISOString() ?? null,
      },
    };
  } catch (err) {
    console.error("renameChatSession error:", err);
    return { success: false, error: messages.errors.saveCanvas };
  }
}

const deleteSessionSchema = z.object({
  sessionId: z.string().trim().min(1),
});

export async function deleteChatSession(
  input: z.infer<typeof deleteSessionSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = deleteSessionSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }

    const owned = await prisma.canvasChatSession.findFirst({
      where: { id: parsed.data.sessionId, canvas: { userId } },
      select: { id: true },
    });
    if (!owned) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    await prisma.canvasChatSession.delete({ where: { id: owned.id } });
    return { success: true };
  } catch (err) {
    console.error("deleteChatSession error:", err);
    return { success: false, error: messages.errors.deleteCanvas };
  }
}

const archiveSessionSchema = z.object({
  sessionId: z.string().trim().min(1),
  archived: z.boolean(),
});

export async function archiveChatSession(
  input: z.infer<typeof archiveSessionSchema>,
): Promise<ActionResult<{ session: ChatSessionDto }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = archiveSessionSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.saveCanvas };
    }

    const owned = await prisma.canvasChatSession.findFirst({
      where: { id: parsed.data.sessionId, canvas: { userId } },
      select: { id: true },
    });
    if (!owned) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const row = await prisma.canvasChatSession.update({
      where: { id: owned.id },
      data: { archivedAt: parsed.data.archived ? new Date() : null },
      select: {
        id: true,
        title: true,
        updatedAt: true,
        createdAt: true,
        archivedAt: true,
      },
    });

    return {
      success: true,
      session: {
        id: row.id,
        title: row.title,
        updatedAt: row.updatedAt.toISOString(),
        createdAt: row.createdAt.toISOString(),
        archivedAt: row.archivedAt?.toISOString() ?? null,
      },
    };
  } catch (err) {
    console.error("archiveChatSession error:", err);
    return { success: false, error: messages.errors.saveCanvas };
  }
}

export async function duplicateChatSession(
  input: z.infer<typeof deleteSessionSchema>,
): Promise<ActionResult<{ session: RecentChatSessionDto }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = deleteSessionSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }

    const source = await prisma.canvasChatSession.findFirst({
      where: { id: parsed.data.sessionId, canvas: { userId, trashedAt: null } },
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
    if (!source) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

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
      success: true,
      session: {
        id: row.id,
        title: row.title,
        updatedAt: row.updatedAt.toISOString(),
        createdAt: row.createdAt.toISOString(),
        archivedAt: row.archivedAt?.toISOString() ?? null,
        canvasId: row.canvasId,
        canvasTitle: source.canvas.title,
      },
    };
  } catch (err) {
    console.error("duplicateChatSession error:", err);
    return { success: false, error: messages.errors.saveCanvas };
  }
}

const deleteMessageSchema = z.object({
  messageId: z.string().trim().min(1),
  /** When true, also delete every message after this one in the session. */
  andAfter: z.boolean().optional().default(false),
});

export async function deleteChatMessage(
  input: z.infer<typeof deleteMessageSchema>,
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = deleteMessageSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }

    const row = await prisma.canvasChatMessage.findFirst({
      where: {
        id: parsed.data.messageId,
        session: { canvas: { userId } },
      },
      select: {
        id: true,
        createdAt: true,
        sessionId: true,
      },
    });
    if (!row) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    if (parsed.data.andAfter) {
      await prisma.canvasChatMessage.deleteMany({
        where: {
          sessionId: row.sessionId,
          createdAt: { gte: row.createdAt },
        },
      });
    } else {
      await prisma.canvasChatMessage.delete({ where: { id: row.id } });
    }

    await prisma.canvasChatSession.update({
      where: { id: row.sessionId },
      data: { updatedAt: new Date() },
    });

    return { success: true };
  } catch (err) {
    console.error("deleteChatMessage error:", err);
    return { success: false, error: messages.errors.deleteCanvas };
  }
}

export async function listChatMessages(
  input: z.infer<typeof listMessagesSchema>,
): Promise<ActionResult<{ messages: ChatMessageDto[] }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = listMessagesSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.canvasIdRequired };
    }

    const session = await prisma.canvasChatSession.findFirst({
      where: { id: parsed.data.sessionId, canvas: { userId } },
      select: { id: true },
    });
    if (!session) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const rows = await prisma.canvasChatMessage.findMany({
      where: { sessionId: session.id },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        role: true,
        content: true,
        meta: true,
        createdAt: true,
      },
    });

    return {
      success: true,
      messages: rows.map((row) => ({
        id: row.id,
        role: row.role,
        content: row.content,
        meta: row.meta,
        createdAt: row.createdAt.toISOString(),
      })),
    };
  } catch (err) {
    console.error("listChatMessages error:", err);
    return { success: false, error: messages.errors.loadCanvas };
  }
}
