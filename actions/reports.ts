"use server";

import { requireUserId } from "@/lib/auth/session";
import { emailIsAdmin } from "@/lib/auth-role";
import { messages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { isPlatformAdmin } from "@/lib/roles";

const REASONS = ["spam", "copyright", "harassment", "other"] as const;

export type ReportReason = (typeof REASONS)[number];

export type CommunityReportItem = {
  id: string;
  reason: string;
  details: string;
  status: "OPEN" | "REVIEWED" | "DISMISSED";
  createdAt: string;
  projectId: string;
  projectTitle: string;
  userEmail: string;
  userName: string | null;
};

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

function isReason(value: string): value is ReportReason {
  return (REASONS as readonly string[]).includes(value);
}

async function requireAdminId(): Promise<string | null> {
  const userId = await requireUserId();
  if (!userId) return null;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true },
  });
  if (!user) return null;
  if (isPlatformAdmin(user.role) || emailIsAdmin(user.email)) return user.id;
  return null;
}

export async function submitCommunityReport(input: {
  projectId: string;
  reason: string;
  details?: string;
}): Promise<ActionResult<object>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const projectId = input.projectId.trim();
    const reason = input.reason.trim();
    if (!projectId || !isReason(reason)) {
      return { success: false, error: messages.errors.generic };
    }
    const details = (input.details ?? "").trim().slice(0, 2000);

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        isPublic: true,
        trashedAt: null,
        communityStatus: "APPROVED",
      },
      select: { id: true },
    });
    if (!project) return { success: false, error: messages.errors.projectNotFound };

    await prisma.communityReport.create({
      data: { projectId, userId, reason, details },
    });
    return { success: true };
  } catch (err) {
    console.error("submitCommunityReport:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function listCommunityReports(): Promise<
  ActionResult<{ items: CommunityReportItem[] }>
> {
  try {
    if (!(await requireAdminId())) {
      return { success: false, error: messages.errors.unauthorized };
    }
    const rows = await prisma.communityReport.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        project: { select: { title: true } },
        user: { select: { email: true, name: true } },
      },
    });
    return {
      success: true,
      items: rows.map((row) => ({
        id: row.id,
        reason: row.reason,
        details: row.details,
        status: row.status,
        createdAt: row.createdAt.toISOString(),
        projectId: row.projectId,
        projectTitle: row.project.title,
        userEmail: row.user.email,
        userName: row.user.name,
      })),
    };
  } catch (err) {
    console.error("listCommunityReports:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function setCommunityReportStatus(
  id: string,
  status: "OPEN" | "REVIEWED" | "DISMISSED",
): Promise<ActionResult<object>> {
  try {
    if (!(await requireAdminId())) {
      return { success: false, error: messages.errors.unauthorized };
    }
    await prisma.communityReport.update({
      where: { id },
      data: { status },
    });
    return { success: true };
  } catch (err) {
    console.error("setCommunityReportStatus:", err);
    return { success: false, error: messages.errors.generic };
  }
}
