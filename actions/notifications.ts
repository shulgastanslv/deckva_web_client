"use server";

import { requireUserId } from "@/lib/auth/session";
import { messages } from "@/lib/messages";
import { StudioNotify } from "@/lib/notifications/push";
import { prisma } from "@/lib/prisma";
import {
  COMMUNITY_NOTICE_HREF,
  TOOL_NOTICES,
  type NotifyTemplateId,
  type NotifyVars,
} from "@/lib/notifications/templates";

type ActionResult = { success: true } | { success: false; error: string };

const ALLOWED: ReadonlySet<NotifyTemplateId> = new Set([
  "projectCreated",
  "generationDone",
  "published",
  "republished",
  "unpublished",
  "exported",
  "copied",
  "imported",
]);

/**
 * Client entry for template inbox rows (export, blank project, copy, …).
 * Prefer calling `StudioNotify` from other server actions when you already have userId.
 */
export async function notifyMe(
  template: NotifyTemplateId,
  vars: NotifyVars = {},
): Promise<ActionResult> {
  try {
    if (!ALLOWED.has(template)) {
      return { success: false, error: messages.errors.generic };
    }
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    await StudioNotify.push(userId, template, vars);
    return { success: true };
  } catch (err) {
    console.error("notifyMe error:", err);
    return { success: false, error: messages.errors.sendNotification };
  }
}

/** One inbox row pointing at Community, so people know they can post templates. */
export async function ensureCommunityNotice(): Promise<
  ActionResult & { created?: boolean }
> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const existing = await prisma.notification.findFirst({
      where: { userId, href: COMMUNITY_NOTICE_HREF },
      select: { id: true },
    });
    if (existing) return { success: true, created: false };

    await StudioNotify.push(userId, "communityPost");
    return { success: true, created: true };
  } catch (err) {
    console.error("ensureCommunityNotice error:", err);
    return { success: false, error: messages.errors.sendNotification };
  }
}

/** Seed inbox tips about available tools (once per tip href). */
export async function ensureToolsNotices(): Promise<
  ActionResult & { created?: number }
> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const hrefs = TOOL_NOTICES.map((item) => item.href);
    const existing = await prisma.notification.findMany({
      where: { userId, href: { in: hrefs } },
      select: { href: true },
    });
    const have = new Set(
      existing.map((row) => row.href).filter((href): href is string => Boolean(href)),
    );

    let created = 0;
    for (const tip of TOOL_NOTICES) {
      if (have.has(tip.href)) continue;
      await StudioNotify.push(userId, tip.id);
      created += 1;
    }

    return { success: true, created };
  } catch (err) {
    console.error("ensureToolsNotices error:", err);
    return { success: false, error: messages.errors.sendNotification };
  }
}
