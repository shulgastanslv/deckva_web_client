"use server";

import { z } from "zod";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth/session";
import { getMessages } from "@/lib/messages";
import {
  NOTIFY_DEFAULTS,
  notifyPrefsSchema,
  parseNotifyPrefs,
  type NotifyPrefs,
} from "@/lib/notifications/prefs";
import { prisma } from "@/lib/prisma";

export type NotificationItem = {
  id: string;
  kind: string;
  title: string;
  body: string;
  href: string | null;
  readAt: string | null;
  createdAt: string;
};

const idSchema = z.object({ id: z.string().trim().min(1).max(80) });

export async function getNotifyPrefs(): Promise<ActionResult<{ prefs: NotifyPrefs }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { notifyPrefs: true },
    });
    if (!user) return { success: false, error: messages.errors.accountNotFound };
    return { success: true, prefs: parseNotifyPrefs(user.notifyPrefs) };
  } catch (err) {
    console.error("getNotifyPrefs error:", err);
    return { success: false, error: messages.errors.loadNotifications };
  }
}

export async function saveNotifyPrefs(
  input: NotifyPrefs,
): Promise<ActionResult<{ prefs: NotifyPrefs }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = notifyPrefsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.updateNotifications };
    }
    const prefs = { ...NOTIFY_DEFAULTS, ...parsed.data };
    await prisma.user.update({
      where: { id: userId },
      data: { notifyPrefs: prefs },
    });
    return { success: true, prefs };
  } catch (err) {
    console.error("saveNotifyPrefs error:", err);
    return { success: false, error: messages.errors.updateNotifications };
  }
}

export async function listNotifications(): Promise<
  ActionResult<{ items: NotificationItem[]; unread: number }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const [rows, unread] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
      prisma.notification.count({ where: { userId, readAt: null } }),
    ]);
    return {
      success: true,
      unread,
      items: rows.map((row) => ({
        id: row.id,
        kind: row.kind,
        title: row.title,
        body: row.body,
        href: row.href,
        readAt: row.readAt?.toISOString() ?? null,
        createdAt: row.createdAt.toISOString(),
      })),
    };
  } catch (err) {
    console.error("listNotifications error:", err);
    return { success: false, error: messages.errors.loadNotifications };
  }
}

export async function markNotificationRead(
  input: { id: string },
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = idSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: messages.errors.generic };
    await prisma.notification.updateMany({
      where: { id: parsed.data.id, userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { success: true };
  } catch (err) {
    console.error("markNotificationRead error:", err);
    return { success: false, error: messages.errors.updateNotifications };
  }
}

export async function markAllNotificationsRead(): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    await prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { success: true };
  } catch (err) {
    console.error("markAllNotificationsRead error:", err);
    return { success: false, error: messages.errors.updateNotifications };
  }
}

export async function deleteNotification(
  input: { id: string },
): Promise<ActionResult> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const parsed = idSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: messages.errors.generic };
    await prisma.notification.deleteMany({
      where: { id: parsed.data.id, userId },
    });
    return { success: true };
  } catch (err) {
    console.error("deleteNotification error:", err);
    return { success: false, error: messages.errors.updateNotifications };
  }
}
