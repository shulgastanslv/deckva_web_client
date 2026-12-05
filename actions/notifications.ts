"use server";

import { requireUserId } from "@/lib/auth/session";
import { messages } from "@/lib/messages";
import { StudioNotify } from "@/lib/notifications/push";
import { prisma } from "@/lib/prisma";
import {
  COMMUNITY_NOTICE_HREF,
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
