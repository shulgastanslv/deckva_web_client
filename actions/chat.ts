"use server";

import { z } from "zod";

import { requireUserId } from "@/lib/auth/session";
import { getMessages } from "@/lib/messages";
import { CacheTag, canvasCacheTag } from "@/lib/keys";
import { prisma } from "@/lib/prisma";
import { touchStudioCache } from "@/lib/server/revalidate";
import {
  archiveOwnedChatSession,
  createChatSessionForCanvas,
  deleteChatMessageRows,
  duplicateChatSessionRow,
  findDuplicableChatSession,
  findOwnedCanvas,
  findOwnedChatMessage,
  findOwnedChatSession,
  listChatMessagesForSession,
  listChatSessionsForCanvas,
  listRecentChatSessionsForUser,
  renameOwnedChatSession,
} from "@/server/chats";
import type { ActionResult } from "@/lib/action-result";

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

    const { sessions, nextCursor } = await listRecentChatSessionsForUser({
      userId,
      take: parsed.data.take,
      cursor: parsed.data.cursor,
      archived: parsed.data.archived,
    });

    return {
      success: true,
      sessions,
      nextCursor,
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
    const owned = await findOwnedCanvas(parsed.data.canvasId, userId);
    if (!owned) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const sessions = await listChatSessionsForCanvas(parsed.data.canvasId);
    return { success: true, sessions };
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
    const owned = await findOwnedCanvas(parsed.data.canvasId, userId);
    if (!owned) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const session = await createChatSessionForCanvas({
      canvasId: parsed.data.canvasId,
      title: parsed.data.title,
    });

    touchStudioCache(CacheTag.chats);
    return {
      success: true,
      session,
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
      select: { id: true, canvasId: true },
    });
    if (!owned) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const session = await renameOwnedChatSession(owned.id, parsed.data.title);
    await prisma.canvas.updateMany({
      where: { id: owned.canvasId, userId },
      data: { title: parsed.data.title },
    });

    touchStudioCache(
      CacheTag.chats,
      CacheTag.canvases,
      canvasCacheTag(owned.canvasId),
    );
    return {
      success: true,
      session,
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

    const owned = await findOwnedChatSession(parsed.data.sessionId, userId);
    if (!owned) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    await archiveOwnedChatSession(owned.id, true);
    touchStudioCache(CacheTag.chats);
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

    const owned = await findOwnedChatSession(parsed.data.sessionId, userId);
    if (!owned) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const session = await archiveOwnedChatSession(
      owned.id,
      parsed.data.archived,
    );

    touchStudioCache(CacheTag.chats);
    return {
      success: true,
      session,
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

    const source = await findDuplicableChatSession(
      parsed.data.sessionId,
      userId,
    );
    if (!source) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const session = await duplicateChatSessionRow(source);

    touchStudioCache(CacheTag.chats);
    return {
      success: true,
      session,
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

    const row = await findOwnedChatMessage(parsed.data.messageId, userId);
    if (!row) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    await deleteChatMessageRows({
      id: row.id,
      sessionId: row.sessionId,
      createdAt: row.createdAt,
      andAfter: parsed.data.andAfter,
    });

    touchStudioCache(CacheTag.chats);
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

    const session = await findOwnedChatSession(parsed.data.sessionId, userId);
    if (!session) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const rows = await listChatMessagesForSession(session.id);

    return {
      success: true,
      messages: rows,
    };
  } catch (err) {
    console.error("listChatMessages error:", err);
    return { success: false, error: messages.errors.loadCanvas };
  }
}
