import { prisma } from "@/lib/prisma";
import {
  notifyKindAllowed,
  parseNotifyPrefs,
  type NotifyKind,
} from "@/lib/notifications/prefs";

function fillTitle(template: string, title: string) {
  return template.replaceAll("{title}", title);
}

export async function pushUserNotification(options: {
  userId: string;
  kind: NotifyKind;
  title: string;
  body: string;
  href?: string | null;
  subject?: string;
}) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: options.userId },
      select: { notifyPrefs: true },
    });
    if (!user) return;
    const prefs = parseNotifyPrefs(user.notifyPrefs);
    if (!notifyKindAllowed(prefs, options.kind)) return;
    const subject = (options.subject ?? "").trim() || options.title;
    await prisma.notification.create({
      data: {
        userId: options.userId,
        kind: options.kind,
        title: fillTitle(options.title, subject).slice(0, 160),
        body: fillTitle(options.body, subject).slice(0, 2000),
        href: options.href?.trim() || null,
      },
    });
  } catch (err) {
    console.error("pushUserNotification error:", err);
  }
}
