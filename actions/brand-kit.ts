"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/lib/generated/prisma/client";

import { ensureUserOrganization } from "@/actions/organizations";
import { requireUserId } from "@/lib/auth/session";
import {
  normalizeDocument,
  paintSlide,
  type DocumentMeta,
} from "@/lib/infinity/document-meta";
import { messages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { canManageOrgResource } from "@/lib/studio/org-access";
import type { FabricCanvasJSON } from "@/lib/types";

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

export type BrandKitApplyBackupItem = {
  projectId: string;
  revisionId: string;
  document: DocumentMeta;
};

const MAX_PROJECT_REVISIONS = 25;

function toFabricJSON(value: unknown): FabricCanvasJSON {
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
  return { version: "6.0.0", objects: [], background: "#ffffff" };
}

function emptyCanvasJSON(): FabricCanvasJSON {
  return { version: "6.0.0", objects: [], background: "#ffffff" };
}

function readStoredDocument(canvasJSON: unknown): DocumentMeta {
  if (!canvasJSON || typeof canvasJSON !== "object") return normalizeDocument(null);
  return normalizeDocument((canvasJSON as { snapshot?: unknown }).snapshot);
}

function projectSnapshot(
  slides: Array<{ canvasJSON: FabricCanvasJSON; thumbnail?: string | null }>,
  document?: DocumentMeta,
) {
  const first = slides[0];
  return {
    canvasJSON: {
      ...(first?.canvasJSON ?? emptyCanvasJSON()),
      snapshot: document ?? null,
    } as unknown as Prisma.InputJsonValue,
    thumbnail: first?.thumbnail ?? null,
  };
}

async function trimRevisions(tx: Prisma.TransactionClient, projectId: string) {
  const stale = await tx.projectRevision.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    skip: MAX_PROJECT_REVISIONS,
    select: { id: true },
  });
  if (stale.length === 0) return;
  await tx.projectRevision.deleteMany({
    where: { id: { in: stale.map((row) => row.id) } },
  });
}

/** Apply brand kit document (palette + type) to every active project; paint slide backgrounds. */
export async function applyBrandKitToAllProjects(
  documentInput: DocumentMeta,
): Promise<ActionResult<{ count: number; backup: BrandKitApplyBackupItem[] }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const org = await ensureUserOrganization();
    const organizationId = org.success ? org.organization.id : null;
    const document = normalizeDocument(documentInput);

    const projects = await prisma.project.findMany({
      where: {
        trashedAt: null,
        ...(organizationId ? { organizationId } : { userId }),
      },
      select: {
        id: true,
        title: true,
        userId: true,
        organizationId: true,
        canvasJSON: true,
        thumbnail: true,
        slides: {
          orderBy: { order: "asc" },
          select: { id: true, canvasJSON: true, thumbnail: true },
        },
      },
    });

    const backup: BrandKitApplyBackupItem[] = [];
    const bg = document.palette.background;

    for (const project of projects) {
      if (!(await canManageOrgResource(userId, project))) continue;
      if (project.slides.length === 0) continue;

      const previousDocument = readStoredDocument(project.canvasJSON);
      const previousSlides = project.slides.map((slide) => ({
        canvasJSON: toFabricJSON(slide.canvasJSON),
        thumbnail: slide.thumbnail,
      }));
      const nextSlides = previousSlides.map((slide) => ({
        canvasJSON: paintSlide(slide.canvasJSON, "background", bg),
        thumbnail: slide.thumbnail,
      }));

      const revisionId = await prisma.$transaction(async (tx) => {
        const revision = await tx.projectRevision.create({
          data: {
            projectId: project.id,
            title: project.title,
            thumbnail: previousSlides[0]?.thumbnail ?? project.thumbnail ?? null,
            slides: previousSlides.map((slide) => ({
              canvasJSON: slide.canvasJSON,
              thumbnail: slide.thumbnail ?? null,
            })) as unknown as Prisma.InputJsonValue,
          },
          select: { id: true },
        });
        await trimRevisions(tx, project.id);

        for (let order = 0; order < project.slides.length; order += 1) {
          const slide = project.slides[order]!;
          const next = nextSlides[order]!;
          await tx.slide.update({
            where: { id: slide.id },
            data: {
              canvasJSON: next.canvasJSON as unknown as Prisma.InputJsonValue,
            },
          });
        }

        await tx.project.update({
          where: { id: project.id },
          data: projectSnapshot(nextSlides, document),
        });

        return revision.id;
      }, { maxWait: 10_000, timeout: 30_000 });

      backup.push({
        projectId: project.id,
        revisionId,
        document: previousDocument,
      });
    }

    revalidatePath("/");
    return { success: true, count: backup.length, backup };
  } catch (err) {
    console.error("applyBrandKitToAllProjects error:", err);
    return { success: false, error: messages.errors.saveProject };
  }
}

/** Restore projects from the backup created by applyBrandKitToAllProjects. */
export async function undoBrandKitApplyToProjects(
  items: BrandKitApplyBackupItem[],
): Promise<ActionResult<{ count: number }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!Array.isArray(items) || items.length === 0) {
      return { success: true, count: 0 };
    }

    let count = 0;
    for (const item of items) {
      if (!item?.projectId || !item?.revisionId) continue;

      const project = await prisma.project.findFirst({
        where: { id: item.projectId },
        select: { id: true, userId: true, organizationId: true },
      });
      if (!project || !(await canManageOrgResource(userId, project))) continue;

      const revision = await prisma.projectRevision.findFirst({
        where: { id: item.revisionId, projectId: item.projectId },
      });
      if (!revision) continue;

      const slidesRaw = Array.isArray(revision.slides) ? revision.slides : [];
      const slides = slidesRaw.map((entry) => {
        const row = (entry && typeof entry === "object" ? entry : {}) as {
          canvasJSON?: unknown;
          thumbnail?: string | null;
        };
        return {
          canvasJSON: toFabricJSON(row.canvasJSON),
          thumbnail: typeof row.thumbnail === "string" ? row.thumbnail : null,
        };
      });
      if (slides.length === 0) continue;

      const document = normalizeDocument(item.document);

      await prisma.$transaction(async (tx) => {
        const existingSlides = await tx.slide.findMany({
          where: { projectId: item.projectId },
          orderBy: { order: "asc" },
          select: { id: true },
        });

        const shared = Math.min(existingSlides.length, slides.length);
        for (let order = 0; order < shared; order += 1) {
          const row = slides[order]!;
          await tx.slide.update({
            where: { id: existingSlides[order]!.id },
            data: {
              order,
              canvasJSON: row.canvasJSON as unknown as Prisma.InputJsonValue,
              thumbnail: row.thumbnail,
            },
          });
        }

        if (slides.length > existingSlides.length) {
          await tx.slide.createMany({
            data: slides.slice(existingSlides.length).map((slide, index) => ({
              projectId: item.projectId,
              order: existingSlides.length + index,
              canvasJSON: slide.canvasJSON as unknown as Prisma.InputJsonValue,
              thumbnail: slide.thumbnail,
            })),
          });
        } else if (existingSlides.length > slides.length) {
          await tx.slide.deleteMany({
            where: {
              id: {
                in: existingSlides.slice(slides.length).map((slide) => slide.id),
              },
            },
          });
        }

        await tx.project.update({
          where: { id: item.projectId },
          data: {
            title: revision.title,
            ...projectSnapshot(slides, document),
          },
        });
      }, { maxWait: 10_000, timeout: 30_000 });

      count += 1;
    }

    revalidatePath("/");
    return { success: true, count };
  } catch (err) {
    console.error("undoBrandKitApplyToProjects error:", err);
    return { success: false, error: messages.errors.saveProject };
  }
}
