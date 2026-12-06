"use server";

import { Prisma } from "@/lib/generated/prisma/client";

import { requireUserId } from "@/lib/auth/session";
import { messages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { canAccessOrgResource } from "@/lib/studio/org-access";

export type EditorChatCitation = {
  title: string;
  url: string;
  snippet?: string;
};

export type EditorChatTurn = {
  id: string;
  prompt: string;
  status: "running" | "done" | "error";
  startedAt: number;
  summary?: string;
  error?: string;
  citations?: EditorChatCitation[];
};

export type EditorChatRecord = {
  id: string;
  title: string;
  updatedAt: number;
  pinned: boolean;
  turns: EditorChatTurn[];
};

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

const MAX_CHATS = 80;
const MAX_TURNS = 80;
const MAX_TEXT = 8000;

function clip(value: string, max = MAX_TEXT) {
  return value.trim().slice(0, max);
}

function sanitizeTurns(value: unknown): EditorChatTurn[] {
  if (!Array.isArray(value)) return [];
  const turns: EditorChatTurn[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const prompt = typeof row.prompt === "string" ? clip(row.prompt) : "";
    const id = typeof row.id === "string" ? clip(row.id, 80) : "";
    if (!prompt || !id) continue;
    const status = row.status === "done" || row.status === "error" ? row.status : "done";
    const startedAt = typeof row.startedAt === "number" ? row.startedAt : Date.now();
    const turn: EditorChatTurn = { id, prompt, status, startedAt };
    if (typeof row.summary === "string" && row.summary.trim()) {
      turn.summary = clip(row.summary, 4000);
    }
    if (typeof row.error === "string" && row.error.trim()) {
      turn.error = clip(row.error, 500);
    }
    if (Array.isArray(row.citations)) {
      const citations: EditorChatCitation[] = [];
      for (const source of row.citations) {
        if (!source || typeof source !== "object") continue;
        const card = source as Record<string, unknown>;
        const title = typeof card.title === "string" ? clip(card.title, 200) : "";
        const url = typeof card.url === "string" ? clip(card.url, 500) : "";
        if (!title || !url) continue;
        const citation: EditorChatCitation = { title, url };
        if (typeof card.snippet === "string" && card.snippet.trim()) {
          citation.snippet = clip(card.snippet, 300);
        }
        citations.push(citation);
        if (citations.length >= 4) break;
      }
      if (citations.length > 0) turn.citations = citations;
    }
    turns.push(turn);
    if (turns.length >= MAX_TURNS) break;
  }
  return turns;
}

function toRecord(row: {
  id: string;
  title: string;
  pinned: boolean;
  turns: Prisma.JsonValue;
  updatedAt: Date;
}): EditorChatRecord {
  return {
    id: row.id,
    title: row.title,
    pinned: row.pinned,
    updatedAt: row.updatedAt.getTime(),
    turns: sanitizeTurns(row.turns),
  };
}

async function projectForUser(userId: string, projectId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, trashedAt: null },
    select: { id: true, userId: true, organizationId: true },
  });
  if (!project || !(await canAccessOrgResource(userId, project))) return null;
  return project;
}

async function chatForUser(userId: string, chatId: string) {
  const chat = await prisma.editorChat.findFirst({
    where: { id: chatId, userId },
    include: {
      project: { select: { id: true, userId: true, organizationId: true, trashedAt: true } },
    },
  });
  if (!chat || chat.project.trashedAt) return null;
  if (!(await canAccessOrgResource(userId, chat.project))) return null;
  return chat;
}

export async function listEditorChats(
  projectId: string,
): Promise<ActionResult<{ chats: EditorChatRecord[] }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!projectId) return { success: false, error: messages.errors.projectIdRequired };
    if (!(await projectForUser(userId, projectId))) {
      return { success: false, error: messages.errors.projectNotFound };
    }
    const rows = await prisma.editorChat.findMany({
      where: { projectId, userId },
      orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
      take: MAX_CHATS,
    });
    return { success: true, chats: rows.map(toRecord) };
  } catch (error) {
    console.error("listEditorChats", error);
    return { success: false, error: messages.errors.loadChats };
  }
}

export async function createEditorChat(input: {
  projectId: string;
  title: string;
}): Promise<ActionResult<{ chat: EditorChatRecord }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!input.projectId) return { success: false, error: messages.errors.projectIdRequired };
    if (!(await projectForUser(userId, input.projectId))) {
      return { success: false, error: messages.errors.projectNotFound };
    }
    const count = await prisma.editorChat.count({
      where: { projectId: input.projectId, userId },
    });
    if (count >= MAX_CHATS) {
      const oldest = await prisma.editorChat.findFirst({
        where: { projectId: input.projectId, userId, pinned: false },
        orderBy: { updatedAt: "asc" },
        select: { id: true },
      });
      if (oldest) await prisma.editorChat.delete({ where: { id: oldest.id } });
    }
    const row = await prisma.editorChat.create({
      data: {
        projectId: input.projectId,
        userId,
        title: clip(input.title, 120),
        turns: [],
      },
    });
    return { success: true, chat: toRecord(row) };
  } catch (error) {
    console.error("createEditorChat", error);
    return { success: false, error: messages.errors.saveChat };
  }
}

export async function updateEditorChat(input: {
  id: string;
  title?: string;
  pinned?: boolean;
  turns?: unknown;
}): Promise<ActionResult<{ chat: EditorChatRecord }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const existing = await chatForUser(userId, input.id);
    if (!existing) return { success: false, error: messages.errors.projectNotFound };
    const row = await prisma.editorChat.update({
      where: { id: existing.id },
      data: {
        ...(typeof input.title === "string" ? { title: clip(input.title, 120) } : {}),
        ...(typeof input.pinned === "boolean" ? { pinned: input.pinned } : {}),
        ...(input.turns !== undefined ? { turns: sanitizeTurns(input.turns) } : {}),
      },
    });
    return { success: true, chat: toRecord(row) };
  } catch (error) {
    console.error("updateEditorChat", error);
    return { success: false, error: messages.errors.saveChat };
  }
}

export async function deleteEditorChat(id: string): Promise<ActionResult> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const existing = await chatForUser(userId, id);
    if (!existing) return { success: true };
    await prisma.editorChat.delete({ where: { id: existing.id } });
    return { success: true };
  } catch (error) {
    console.error("deleteEditorChat", error);
    return { success: false, error: messages.errors.saveChat };
  }
}

export async function importEditorChats(input: {
  projectId: string;
  chats: unknown[];
}): Promise<ActionResult<{ chats: EditorChatRecord[] }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!(await projectForUser(userId, input.projectId))) {
      return { success: false, error: messages.errors.projectNotFound };
    }
    const existing = await prisma.editorChat.count({
      where: { projectId: input.projectId, userId },
    });
    if (existing > 0) {
      return listEditorChats(input.projectId);
    }
    const source = Array.isArray(input.chats) ? input.chats.slice(0, MAX_CHATS) : [];
    const created: EditorChatRecord[] = [];
    for (const item of source) {
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      const title = typeof row.title === "string" ? clip(row.title, 120) : "";
      const turns = sanitizeTurns(row.turns);
      if (!title && turns.length === 0) continue;
      const saved = await prisma.editorChat.create({
        data: {
          projectId: input.projectId,
          userId,
          title,
          pinned: row.pinned === true,
          turns,
          ...(typeof row.updatedAt === "number" ? { updatedAt: new Date(row.updatedAt) } : {}),
        },
      });
      created.push(toRecord(saved));
    }
    created.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
    return { success: true, chats: created };
  } catch (error) {
    console.error("importEditorChats", error);
    return { success: false, error: messages.errors.saveChat };
  }
}
