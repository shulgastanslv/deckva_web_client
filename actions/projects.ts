"use server";

import { requireUserId } from "@/lib/auth/session";
import { messages } from "@/lib/messages";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/lib/generated/prisma/client";

import { ensureUserOrganization } from "@/actions/organizations";
import { prisma } from "@/lib/prisma";
import { isPlatformAdmin } from "@/lib/roles";
import {
  canAccessOrgResource,
  canManageOrgResource,
} from "@/lib/studio/org-access";
import type { FabricCanvasJSON } from "@/lib/types";
import {
  emptyInfinityDocument,
  isInfinityDocument,
} from "@/lib/infinity/types";
import { countCarouselFrames } from "@/lib/infinity/frame-count";
import {
  normalizeDocument,
  type DocumentMeta,
} from "@/lib/infinity/document-meta";

export interface ProjectListItem {
  id: string;
  title: string;
  updatedAt: string;
  /** Frames inside canvasJSON. */
  frameCount: number;
  createdAt: string;
  previewUrl: string | null;
  previewUrls: string[];
  authorName: string | null;
  authorImage: string | null;
  authorIsAdmin: boolean;
  trashedAt: string | null;
}

export interface ProjectDetail {
  id: string;
  title: string;
  updatedAt: string;
  thumbnail: string | null;
  /** Infinity document — source of truth. */
  canvasJSON: FabricCanvasJSON;
  document: DocumentMeta;
}

export interface SaveProjectInput {
  title: string;
  /** Infinity (or legacy Fabric) document — source of truth for the canvas. */
  canvasJSON: FabricCanvasJSON;
  /** Cover preview for browse cards. */
  thumbnail?: string | null;
  document?: DocumentMeta;
  /** Persist a change-history snapshot (manual saves). */
  recordRevision?: boolean;
}

export interface ProjectRevisionListItem {
  id: string;
  createdAt: string;
  title: string;
  thumbnail: string | null;
  frameCount: number;
}

const MAX_PROJECT_REVISIONS = 25;

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

function toFabricJSON(value: unknown): FabricCanvasJSON {
  if (isInfinityDocument(value)) {
    return value as unknown as FabricCanvasJSON;
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;
    const { snapshot: _document, ...rest } = record;
    return {
      version: typeof record.version === "string" ? record.version : "6.0.0",
      objects: Array.isArray(record.objects)
        ? (record.objects as Record<string, unknown>[])
        : [],
      ...rest,
    };
  }
  return emptyInfinityDocument() as unknown as FabricCanvasJSON;
}

function emptyCanvasJSON(): FabricCanvasJSON {
  return emptyInfinityDocument() as unknown as FabricCanvasJSON;
}

function readStoredDocument(canvasJSON: unknown): DocumentMeta {
  if (!canvasJSON || typeof canvasJSON !== "object") return normalizeDocument(null);
  return normalizeDocument((canvasJSON as { snapshot?: unknown }).snapshot);
}

function projectSnapshotFromDocument(
  canvasJSON: FabricCanvasJSON,
  document?: DocumentMeta,
  thumbnail?: string | null,
) {
  return {
    canvasJSON: {
      ...canvasJSON,
      snapshot: document ?? null,
    } as unknown as Prisma.InputJsonValue,
    thumbnail: thumbnail ?? null,
  };
}

function toProjectDetail(project: {
  id: string;
  title: string;
  updatedAt: Date;
  canvasJSON: unknown;
  thumbnail?: string | null;
}): ProjectDetail {
  return {
    id: project.id,
    title: project.title,
    updatedAt: project.updatedAt.toISOString(),
    thumbnail: project.thumbnail ?? null,
    canvasJSON: toFabricJSON(project.canvasJSON),
    document: readStoredDocument(project.canvasJSON),
  };
}

export async function getUserProjects(options?: {
  /** When true, only trashed projects; otherwise active (non-trashed). */
  trashed?: boolean;
}): Promise<ActionResult<{ projects: ProjectListItem[] }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const org = await ensureUserOrganization();
    const organizationId = org.success ? org.organization.id : null;
    const inTrash = options?.trashed === true;

    // Shared workspace: every org member sees org projects, not only their own.
    const rawProjects = await prisma.project.findMany({
      where: {
        ...(organizationId
          ? { organizationId }
          : { userId }),
        ...(inTrash
          ? { trashedAt: { not: null } }
          : { trashedAt: null }),
      },
      orderBy: inTrash ? { trashedAt: "desc" } : { updatedAt: "desc" },
      include: {
        user: { select: { name: true, email: true, image: true, role: true } },
      },
    });

    const projects: ProjectListItem[] = rawProjects.map((p) => {
      const previewUrls = p.thumbnail ? [p.thumbnail] : [];
      return {
        id: p.id,
        title: p.title,
        updatedAt: (p.trashedAt ?? p.updatedAt).toISOString(),
        frameCount: countCarouselFrames(p.canvasJSON),
        createdAt: p.createdAt.toISOString(),
        previewUrl: previewUrls[0] ?? null,
        previewUrls,
        authorName: p.user.name || p.user.email,
        authorImage: p.user.image,
        authorIsAdmin: isPlatformAdmin(p.user.role),
        trashedAt: p.trashedAt?.toISOString() ?? null,
      };
    });

    return { success: true, projects };
  } catch (err) {
    console.error("getUserProjects error:", err);
    return { success: false, error: messages.errors.loadProjects };
  }
}

export async function createProject(input?: {
  title?: string;
}): Promise<ActionResult<{ projectId: string; project: ProjectDetail }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const org = await ensureUserOrganization();
    if (!org.success) {
      return { success: false, error: messages.errors.ensureOrganization };
    }
    const organizationId = org.organization.id;

    const title = input?.title?.trim() || "Untitled";
    const blankDoc = emptyCanvasJSON();

    const project = await prisma.project.create({
      data: {
        userId,
        organizationId,
        title,
        ...projectSnapshotFromDocument(blankDoc, normalizeDocument(null), null),
      },
    });

    revalidatePath("/");

    return {
      success: true,
      projectId: project.id,
      project: toProjectDetail(project),
    };
  } catch (err) {
    console.error("createProject error:", err);
    return { success: false, error: messages.errors.createProject };
  }
}

export async function getProjectById(
  projectId: string,
): Promise<ActionResult<{ project: ProjectDetail; isOwner: boolean }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!projectId) return { success: false, error: messages.errors.projectIdRequired };

    const project = await prisma.project.findFirst({
      where: { id: projectId, trashedAt: null },
    });

    if (!project || !(await canAccessOrgResource(userId, project))) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    return {
      success: true,
      isOwner: project.userId === userId,
      project: toProjectDetail(project),
    };
  } catch (err) {
    console.error("getProjectById error:", err);
    return { success: false, error: messages.errors.loadProject };
  }
}

/** Persist project meta + infinity canvasJSON. */
export async function saveProject(
  projectId: string,
  input: SaveProjectInput,
): Promise<ActionResult<{ updatedAt: string }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!projectId) return { success: false, error: messages.errors.projectIdRequired };
    if (!input.canvasJSON) {
      return { success: false, error: messages.errors.slideRequired };
    }

    const existing = await prisma.project.findFirst({
      where: { id: projectId },
      select: { id: true, userId: true, organizationId: true },
    });
    if (
      !existing ||
      !(await canAccessOrgResource(userId, existing))
    ) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const canvasJSON = toFabricJSON(input.canvasJSON);
    const thumbnail = input.thumbnail ?? null;
    const title = input.title.trim() || "Untitled";
    const snapshot = projectSnapshotFromDocument(
      canvasJSON,
      input.document,
      thumbnail,
    );

    const updated = await prisma.$transaction(async (tx) => {
      if (input.recordRevision) {
        await tx.projectRevision.create({
          data: {
            projectId,
            title,
            thumbnail,
            canvasJSON: canvasJSON as unknown as Prisma.InputJsonValue,
          },
        });

        const stale = await tx.projectRevision.findMany({
          where: { projectId },
          orderBy: { createdAt: "desc" },
          skip: MAX_PROJECT_REVISIONS,
          select: { id: true },
        });
        if (stale.length > 0) {
          await tx.projectRevision.deleteMany({
            where: { id: { in: stale.map((row) => row.id) } },
          });
        }
      }

      return tx.project.update({
        where: { id: projectId },
        data: {
          title,
          ...snapshot,
        },
        select: { updatedAt: true },
      });
    }, { maxWait: 10_000, timeout: 30_000 });

    revalidatePath("/");
    return { success: true, updatedAt: updated.updatedAt.toISOString() };
  } catch (err) {
    console.error("saveProject error:", err);
    return { success: false, error: messages.errors.saveProject };
  }
}

export async function listProjectRevisions(
  projectId: string,
): Promise<ActionResult<{ revisions: ProjectRevisionListItem[] }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!projectId) return { success: false, error: messages.errors.projectIdRequired };

    const project = await prisma.project.findFirst({
      where: { id: projectId },
      select: { id: true, userId: true, organizationId: true },
    });
    if (!project || !(await canAccessOrgResource(userId, project))) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const rows = await prisma.projectRevision.findMany({
      where: { projectId },
      orderBy: { createdAt: "desc" },
      take: MAX_PROJECT_REVISIONS,
      select: {
        id: true,
        createdAt: true,
        title: true,
        thumbnail: true,
        canvasJSON: true,
      },
    });

    return {
      success: true,
      revisions: rows.map((row) => ({
        id: row.id,
        createdAt: row.createdAt.toISOString(),
        title: row.title,
        thumbnail: row.thumbnail,
        frameCount: countCarouselFrames(row.canvasJSON),
      })),
    };
  } catch (err) {
    console.error("listProjectRevisions error:", err);
    return { success: false, error: messages.errors.loadProject };
  }
}

export async function restoreProjectRevision(
  projectId: string,
  revisionId: string,
): Promise<ActionResult<{ project: ProjectDetail }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!projectId || !revisionId) {
      return { success: false, error: messages.errors.projectIdRequired };
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId },
      select: {
        id: true,
        userId: true,
        organizationId: true,
        canvasJSON: true,
      },
    });
    if (!project || !(await canManageOrgResource(userId, project))) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const revision = await prisma.projectRevision.findFirst({
      where: { id: revisionId, projectId },
    });
    if (!revision) return { success: false, error: messages.errors.projectNotFound };

    const canvasJSON = toFabricJSON(revision.canvasJSON);
    const document = readStoredDocument(canvasJSON);
    await prisma.project.update({
      where: { id: projectId },
      data: {
        title: revision.title,
        ...projectSnapshotFromDocument(
          canvasJSON,
          document,
          revision.thumbnail,
        ),
      },
    });

    const fresh = await getProjectById(projectId);
    if (!fresh.success) {
      return { success: false, error: messages.errors.loadProject };
    }
    return { success: true, project: fresh.project };
  } catch (err) {
    console.error("restoreProjectRevision error:", err);
    return { success: false, error: messages.errors.saveProject };
  }
}

export async function deleteProjectRevision(
  projectId: string,
  revisionId: string,
): Promise<ActionResult> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!projectId || !revisionId) {
      return { success: false, error: messages.errors.projectIdRequired };
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId },
      select: { id: true, userId: true, organizationId: true },
    });
    if (!project || !(await canManageOrgResource(userId, project))) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const result = await prisma.projectRevision.deleteMany({
      where: { id: revisionId, projectId },
    });
    if (result.count === 0) {
      return { success: false, error: messages.errors.projectNotFound };
    }
    return { success: true };
  } catch (err) {
    console.error("deleteProjectRevision error:", err);
    return { success: false, error: messages.errors.saveProject };
  }
}

/** Create a project from the current editor state (first save of an unsaved draft). */
export async function saveAsNewProject(
  input: SaveProjectInput,
): Promise<ActionResult<{ projectId: string; updatedAt: string }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!input.canvasJSON) {
      return { success: false, error: messages.errors.slideRequired };
    }

    const org = await ensureUserOrganization();
    const organizationId = org.success ? org.organization.id : null;
    const canvasJSON = toFabricJSON(input.canvasJSON);

    const project = await prisma.project.create({
      data: {
        userId,
        organizationId,
        title: input.title.trim() || "Untitled",
        ...projectSnapshotFromDocument(
          canvasJSON,
          input.document,
          input.thumbnail ?? null,
        ),
      },
      select: { id: true, updatedAt: true },
    });

    revalidatePath("/");
    return {
      success: true,
      projectId: project.id,
      updatedAt: project.updatedAt.toISOString(),
    };
  } catch (err) {
    console.error("saveAsNewProject error:", err);
    return { success: false, error: messages.errors.saveProject };
  }
}

/** Update cover thumbnail without rewriting canvasJSON. */
export async function saveProjectThumbnail(
  projectId: string,
  thumbnail: string | null,
): Promise<ActionResult<{ updated: boolean }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!projectId) return { success: false, error: messages.errors.projectIdRequired };

    const access = await prisma.project.findFirst({
      where: { id: projectId },
      select: { userId: true, organizationId: true, thumbnail: true, updatedAt: true },
    });
    if (!access || !(await canAccessOrgResource(userId, access))) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const next = thumbnail?.trim() || null;
    if ((access.thumbnail ?? null) === next) {
      return { success: true, updated: false };
    }

    await prisma.project.update({
      where: { id: projectId },
      data: { thumbnail: next, updatedAt: access.updatedAt },
    });
    return { success: true, updated: true };
  } catch (err) {
    console.error("saveProjectThumbnail error:", err);
    return { success: false, error: messages.errors.saveThumbnails };
  }
}

export async function updateProjectTitle(
  projectId: string,
  title: string,
): Promise<ActionResult<object>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!projectId) return { success: false, error: messages.errors.projectIdRequired };

    const existing = await prisma.project.findFirst({
      where: { id: projectId },
      select: { id: true, userId: true, organizationId: true },
    });
    if (!existing || !(await canAccessOrgResource(userId, existing))) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    await prisma.project.update({
      where: { id: projectId },
      data: { title: title.trim() || "Untitled Carousel" },
    });
    return { success: true };
  } catch {
    return { success: false, error: messages.errors.renameProject };
  }
}

export async function duplicateProject(
  projectId: string,
): Promise<ActionResult<{ projectId: string }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const project = await prisma.project.findFirst({
      where: { id: projectId },
    });
    if (!project || !(await canAccessOrgResource(userId, project))) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const org = await ensureUserOrganization();
    const organizationId = org.success
      ? org.organization.id
      : project.organizationId;

    const copy = await prisma.project.create({
      data: {
        title: `${project.title} copy`,
        canvasJSON: project.canvasJSON as Prisma.InputJsonValue,
        thumbnail: project.thumbnail,
        userId,
        organizationId,
      },
      select: { id: true },
    });

    revalidatePath("/");
    return { success: true, projectId: copy.id };
  } catch (err) {
    console.error("duplicateProject error:", err);
    return { success: false, error: messages.errors.duplicateProject };
  }
}

async function managedProjectIds(
  userId: string,
  projectIds: string[],
): Promise<string[]> {
  const unique = [...new Set(projectIds.filter(Boolean))];
  if (unique.length === 0) return [];
  const rows = await prisma.project.findMany({
    where: { id: { in: unique } },
    select: { id: true, userId: true, organizationId: true },
  });
  const allowed: string[] = [];
  for (const row of rows) {
    if (await canManageOrgResource(userId, row)) allowed.push(row.id);
  }
  return allowed;
}

/** Move project(s) to Trash (soft-delete). */
export async function deleteProject(projectId: string): Promise<ActionResult<object>> {
  return trashProjects([projectId]);
}

export async function trashProjects(
  projectIds: string[],
): Promise<ActionResult<{ count: number }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const ids = await managedProjectIds(userId, projectIds);
    if (ids.length === 0) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const result = await prisma.project.updateMany({
      where: { id: { in: ids }, trashedAt: null },
      data: {
        trashedAt: new Date(),
      },
    });
    revalidatePath("/");
    return { success: true, count: result.count };
  } catch {
    return { success: false, error: messages.errors.deleteProject };
  }
}

export async function restoreProjects(
  projectIds: string[],
): Promise<ActionResult<{ count: number }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const ids = await managedProjectIds(userId, projectIds);
    if (ids.length === 0) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const result = await prisma.project.updateMany({
      where: { id: { in: ids }, trashedAt: { not: null } },
      data: { trashedAt: null },
    });
    revalidatePath("/");
    return { success: true, count: result.count };
  } catch {
    return { success: false, error: messages.errors.restoreProject };
  }
}

export async function permanentlyDeleteProjects(
  projectIds: string[],
): Promise<ActionResult<{ count: number }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const ids = await managedProjectIds(userId, projectIds);
    if (ids.length === 0) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const result = await prisma.project.deleteMany({
      where: { id: { in: ids }, trashedAt: { not: null } },
    });
    revalidatePath("/");
    return { success: true, count: result.count };
  } catch {
    return { success: false, error: messages.errors.deleteProject };
  }
}

export async function emptyTrash(): Promise<ActionResult<{ count: number }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const org = await ensureUserOrganization();
    const organizationId = org.success ? org.organization.id : null;
    const trashed = await prisma.project.findMany({
      where: {
        trashedAt: { not: null },
        ...(organizationId ? { organizationId } : { userId }),
      },
      select: { id: true, userId: true, organizationId: true },
    });
    const ids: string[] = [];
    for (const row of trashed) {
      if (await canManageOrgResource(userId, row)) ids.push(row.id);
    }
    if (ids.length === 0) return { success: true, count: 0 };

    const result = await prisma.project.deleteMany({
      where: { id: { in: ids }, trashedAt: { not: null } },
    });
    revalidatePath("/");
    return { success: true, count: result.count };
  } catch {
    return { success: false, error: messages.errors.deleteProject };
  }
}

