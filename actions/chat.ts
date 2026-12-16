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
      select: { id: true, title: true, updatedAt: true, createdAt: true },
    });

    return {
      success: true,
      sessions: rows.map((row) => ({
        id: row.id,
        title: row.title,
        updatedAt: row.updatedAt.toISOString(),
        createdAt: row.createdAt.toISOString(),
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
      select: { id: true, title: true, updatedAt: true, createdAt: true },
    });

    return {
      success: true,
      session: {
        id: row.id,
        title: row.title,
        updatedAt: row.updatedAt.toISOString(),
        createdAt: row.createdAt.toISOString(),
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
