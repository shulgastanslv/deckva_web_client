import { z } from "zod";

import { writeAudit } from "@/lib/admin/audit";
import { toCsv } from "@/lib/admin/csv";
import { AdminHttpError } from "@/lib/admin/errors";
import type { StaffActor } from "@/lib/admin/guard";
import { listMeta, offsetOf, parseListQuery } from "@/lib/admin/pagination";
import { presentPii } from "@/lib/admin/pii";
import { clientIp, clientUa, readJson } from "@/lib/admin/request";
import { hasPermission, type AdminPermission } from "@/lib/admin/roles";
import { getAppSettings, saveAppSettings } from "@/lib/admin/settings";
import { isStyleChipKey, listStyleChips, THEME_LIMIT } from "@/lib/admin/style-chips";
import { fromPrismaProvider, fromPrismaStatus } from "@/lib/connectors/map";
import type { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { publicWorkPreviewSrc } from "@/lib/studio/public-feed";

type Ctx = {
  request: Request;
  url: URL;
  parts: string[];
  actor: StaffActor;
};

function ok(data: unknown) {
  return Response.json({ success: true, ...(data as object) });
}

function need(actor: StaffActor, permission: AdminPermission) {
  if (!hasPermission(actor.role, permission)) {
    throw new AdminHttpError(403, "FORBIDDEN", "Insufficient permission");
  }
}

function parseDate(value: string | null): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

async function audit(
  ctx: Ctx,
  action: string,
  entityKind: string,
  entityId: string | null,
  extra?: { reason?: string | null; before?: unknown; after?: unknown },
) {
  await writeAudit({
    actorId: ctx.actor.id,
    action,
    entityKind,
    entityId,
    reason: extra?.reason,
    before: extra?.before,
    after: extra?.after,
    ip: clientIp(ctx.request),
    userAgent: clientUa(ctx.request),
  });
}

const reasonSchema = z.object({
  reason: z.string().trim().min(2).max(500).optional(),
  confirm: z.string().optional(),
  ids: z.array(z.string()).max(100).optional(),
});

export async function handleGallery(ctx: Ctx, method: string) {
  need(ctx.actor, "gallery.read");
  const id = ctx.parts[1];
  const action = ctx.parts[2];

  if (method === "GET" && !id) {
    const query = parseListQuery(ctx.url);
    const status = ctx.url.searchParams.get("status") ?? "PENDING";
    const where: Prisma.PublicWorkWhereInput = {
      AND: [
        query.q ? { title: { contains: query.q, mode: "insensitive" } } : {},
        status && status !== "all"
          ? { moderationStatus: status as Prisma.EnumPublicModerationStatusFilter["equals"] }
          : {},
        ctx.url.searchParams.get("featured") === "1" ? { featured: true } : {},
      ],
    };
    const [total, rows] = await Promise.all([
      prisma.publicWork.count({ where }),
      prisma.publicWork.findMany({
        where,
        orderBy: { createdAt: query.dir },
        skip: offsetOf(query),
        take: query.pageSize,
        select: {
          id: true,
          title: true,
          layout: true,
          kind: true,
          itemCount: true,
          featured: true,
          moderationStatus: true,
          createdAt: true,
          user: { select: { id: true, email: true, name: true } },
        },
      }),
    ]);
    return ok({
      items: rows.map((row) => {
        const pii = presentPii(ctx.actor.role, row.user);
        return {
          id: row.id,
          title: row.title,
          layout: row.layout,
          kind: row.kind,
          itemCount: row.itemCount,
          featured: row.featured,
          moderationStatus: row.moderationStatus,
          createdAt: row.createdAt.toISOString(),
          previewSrc: publicWorkPreviewSrc(row.id),
          owner: { id: row.user.id, email: pii.email, name: pii.name },
        };
      }),
      meta: listMeta(total, query),
    });
  }

  if (method === "GET" && id) {
    const work = await prisma.publicWork.findUnique({
      where: { id },
      include: { user: { select: { id: true, email: true, name: true } } },
    });
    if (!work) throw new AdminHttpError(404, "NOT_FOUND", "Work not found");
    const pii = presentPii(ctx.actor.role, work.user);
    const items = Array.isArray(work.items) ? work.items : [];
    return ok({
      item: {
        id: work.id,
        title: work.title,
        description: work.description,
        layout: work.layout,
        kind: work.kind,
        featured: work.featured,
        moderationStatus: work.moderationStatus,
        rejectionReason: work.rejectionReason,
        previewSrc: publicWorkPreviewSrc(work.id),
        slides: items.map((_, index) => publicWorkPreviewSrc(work.id, index)),
        owner: { id: work.user.id, email: pii.email, name: pii.name },
      },
    });
  }

  if (method === "POST") {
    need(ctx.actor, "gallery.moderate");
    const body = reasonSchema
      .extend({
        action: z.enum(["approve", "reject", "feature", "unfeature", "remove"]).optional(),
        ids: z.array(z.string()).optional(),
      })
      .parse(await readJson(ctx.request));
    const ids = id && id !== "bulk" ? [id] : body.ids ?? [];
    const act = action && action !== "bulk" ? action : body.action;
    if (!act || ids.length === 0) {
      throw new AdminHttpError(400, "INVALID", "Action and ids required");
    }
    if (act === "remove" && ids.length > 1 && body.confirm !== "REMOVE") {
      throw new AdminHttpError(400, "CONFIRM", "Type REMOVE to confirm bulk remove");
    }
    const data: Prisma.PublicWorkUpdateManyMutationInput =
      act === "approve"
        ? { moderationStatus: "APPROVED", moderatedAt: new Date(), moderatedById: ctx.actor.id, rejectionReason: null, removedAt: null }
        : act === "reject"
          ? { moderationStatus: "REJECTED", moderatedAt: new Date(), moderatedById: ctx.actor.id, rejectionReason: body.reason ?? "rejected" }
          : act === "feature"
            ? { featured: true }
            : act === "unfeature"
              ? { featured: false }
              : { moderationStatus: "REMOVED", removedAt: new Date(), featured: false, moderatedAt: new Date(), moderatedById: ctx.actor.id };
    await prisma.publicWork.updateMany({ where: { id: { in: ids } }, data });
    await audit(ctx, `gallery.${act}`, "publicWork", ids[0] ?? null, {
      reason: body.reason,
      after: { ids },
    });
    return ok({ count: ids.length });
  }

  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

export async function handleAssets(ctx: Ctx, method: string) {
  need(ctx.actor, "assets.read");
  const id = ctx.parts[1];

  if (method === "GET" && ctx.parts[1] === "usage") {
    const [agg, orphans, trashed] = await Promise.all([
      prisma.mediaAsset.aggregate({
        _sum: { bytes: true },
        _count: true,
        where: { trashedAt: null },
      }),
      prisma.mediaAsset.count({
        where: { folderId: null, trashedAt: null },
      }),
      prisma.mediaAsset.count({ where: { trashedAt: { not: null } } }),
    ]);
    return ok({
      usage: {
        bytes: agg._sum.bytes ?? 0,
        count: agg._count,
        orphans,
        trashed,
      },
    });
  }

  if (method === "GET" && !id) {
    const query = parseListQuery(ctx.url);
    const status = ctx.url.searchParams.get("status");
    const owner = ctx.url.searchParams.get("owner");
    const folderId = ctx.url.searchParams.get("folderId");
    const where: Prisma.MediaAssetWhereInput = {
      AND: [
        query.q ? { name: { contains: query.q, mode: "insensitive" } } : {},
        owner ? { userId: owner } : {},
        folderId ? { folderId } : {},
        status === "trashed"
          ? { trashedAt: { not: null } }
          : status === "orphan"
            ? { folderId: null, trashedAt: null }
            : status === "active"
              ? { trashedAt: null }
              : {},
      ],
    };
    const [total, rows] = await Promise.all([
      prisma.mediaAsset.count({ where }),
      prisma.mediaAsset.findMany({
        where,
        orderBy: { updatedAt: query.dir },
        skip: offsetOf(query),
        take: query.pageSize,
        select: {
          id: true,
          name: true,
          mimeType: true,
          bytes: true,
          width: true,
          height: true,
          folderId: true,
          isPublic: true,
          trashedAt: true,
          updatedAt: true,
          dataUrl: true,
          user: { select: { id: true, email: true, name: true } },
        },
      }),
    ]);
    return ok({
      items: rows.map((row) => {
        const pii = presentPii(ctx.actor.role, row.user);
        const preview =
          row.dataUrl.length < 180_000 && row.dataUrl.startsWith("data:image/")
            ? row.dataUrl
            : null;
        return {
          id: row.id,
          name: row.name,
          mimeType: row.mimeType,
          bytes: row.bytes,
          width: row.width,
          height: row.height,
          folderId: row.folderId,
          isPublic: row.isPublic,
          trashedAt: row.trashedAt?.toISOString() ?? null,
          updatedAt: row.updatedAt.toISOString(),
          preview,
          owner: { id: row.user.id, email: pii.email, name: pii.name },
        };
      }),
      meta: listMeta(total, query),
    });
  }

  if (method === "POST") {
    need(ctx.actor, "assets.write");
    const body = reasonSchema
      .extend({
        action: z.enum(["delete", "restore", "move", "cleanup"]),
        ids: z.array(z.string()).optional(),
        folderId: z.string().nullable().optional(),
      })
      .parse(await readJson(ctx.request));
    if ((body.action === "delete" || body.action === "cleanup") && body.confirm !== "DELETE") {
      throw new AdminHttpError(400, "CONFIRM", "Type DELETE to confirm");
    }
    if (body.action === "cleanup") {
      const orphans = await prisma.mediaAsset.findMany({
        where: { folderId: null, trashedAt: null, publicWorks: { none: {} } },
        select: { id: true },
        take: 200,
      });
      await prisma.mediaAsset.updateMany({
        where: { id: { in: orphans.map((row) => row.id) } },
        data: { trashedAt: new Date() },
      });
      await audit(ctx, "assets.cleanup", "asset", null, {
        reason: body.reason,
        after: { count: orphans.length },
      });
      return ok({ count: orphans.length });
    }
    const ids = body.ids ?? [];
    if (ids.length === 0) throw new AdminHttpError(400, "INVALID", "ids required");
    if (body.action === "restore") {
      await prisma.mediaAsset.updateMany({
        where: { id: { in: ids } },
        data: { trashedAt: null },
      });
    } else if (body.action === "move") {
      await prisma.mediaAsset.updateMany({
        where: { id: { in: ids } },
        data: { folderId: body.folderId ?? null },
      });
    } else {
      await prisma.mediaAsset.updateMany({
        where: { id: { in: ids } },
        data: { trashedAt: new Date() },
      });
    }
    await audit(ctx, `assets.${body.action}`, "asset", ids[0] ?? null, {
      reason: body.reason,
      after: { ids, folderId: body.folderId },
    });
    return ok({ count: ids.length });
  }

  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

export async function handleFolders(ctx: Ctx, method: string) {
  need(ctx.actor, "assets.read");
  if (method === "GET") {
    const owner = ctx.url.searchParams.get("owner");
    const rows = await prisma.mediaFolder.findMany({
      where: owner ? { userId: owner } : {},
      orderBy: { name: "asc" },
      take: 500,
      select: {
        id: true,
        name: true,
        parentId: true,
        userId: true,
        trashedAt: true,
        _count: { select: { assets: true, children: true } },
        user: { select: { email: true, name: true } },
      },
    });
    return ok({
      items: rows.map((row) => {
        const pii = presentPii(ctx.actor.role, row.user);
        return {
          id: row.id,
          name: row.name,
          parentId: row.parentId,
          userId: row.userId,
          trashedAt: row.trashedAt?.toISOString() ?? null,
          assets: row._count.assets,
          children: row._count.children,
          owner: pii,
        };
      }),
    });
  }
  if (method === "POST") {
    need(ctx.actor, "assets.write");
    const body = reasonSchema
      .extend({
        action: z.enum(["delete", "restore", "move"]),
        ids: z.array(z.string()).min(1),
        parentId: z.string().nullable().optional(),
      })
      .parse(await readJson(ctx.request));
    if (body.action === "delete" && body.confirm !== "DELETE") {
      throw new AdminHttpError(400, "CONFIRM", "Type DELETE to confirm");
    }
    if (body.action === "restore") {
      await prisma.mediaFolder.updateMany({
        where: { id: { in: body.ids } },
        data: { trashedAt: null },
      });
    } else if (body.action === "move") {
      await prisma.mediaFolder.updateMany({
        where: { id: { in: body.ids } },
        data: { parentId: body.parentId ?? null },
      });
    } else {
      await prisma.mediaFolder.updateMany({
        where: { id: { in: body.ids } },
        data: { trashedAt: new Date() },
      });
    }
    await audit(ctx, `folders.${body.action}`, "folder", body.ids[0] ?? null, {
      reason: body.reason,
      after: { ids: body.ids },
    });
    return ok({ count: body.ids.length });
  }
  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

export async function handleConnectors(ctx: Ctx, method: string) {
  need(ctx.actor, "connectors.read");
  const id = ctx.parts[1];
  if (method === "GET" && !id) {
    const query = parseListQuery(ctx.url);
    const status = ctx.url.searchParams.get("status");
    const provider = ctx.url.searchParams.get("provider");
    const where: Prisma.ConnectorAccountWhereInput = {
      AND: [
        query.q
          ? {
              OR: [
                { displayName: { contains: query.q, mode: "insensitive" } },
                { user: { email: { contains: query.q, mode: "insensitive" } } },
              ],
            }
          : {},
        status ? { status: status as never } : {},
        provider ? { provider: provider as never } : {},
      ],
    };
    const [total, rows] = await Promise.all([
      prisma.connectorAccount.count({ where }),
      prisma.connectorAccount.findMany({
        where,
        orderBy: { updatedAt: query.dir },
        skip: offsetOf(query),
        take: query.pageSize,
        select: {
          id: true,
          provider: true,
          status: true,
          displayName: true,
          scopes: true,
          lastSyncedAt: true,
          errorMessage: true,
          connectedAt: true,
          user: { select: { id: true, email: true, name: true } },
        },
      }),
    ]);
    return ok({
      items: rows.map((row) => {
        const pii = presentPii(ctx.actor.role, row.user);
        return {
          id: row.id,
          provider: fromPrismaProvider(row.provider),
          status: fromPrismaStatus(row.status),
          displayName: row.displayName,
          scopes: row.scopes,
          lastSyncedAt: row.lastSyncedAt?.toISOString() ?? null,
          errorMessage: row.errorMessage,
          connectedAt: row.connectedAt?.toISOString() ?? null,
          owner: { id: row.user.id, email: pii.email, name: pii.name },
        };
      }),
      meta: listMeta(total, query),
    });
  }

  if (method === "GET" && id) {
    const row = await prisma.connectorAccount.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, name: true } },
        events: { orderBy: { createdAt: "desc" }, take: 50 },
      },
    });
    if (!row) throw new AdminHttpError(404, "NOT_FOUND", "Connector not found");
    const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    const events = await prisma.connectorEvent.findMany({
      where: { connectorId: id, createdAt: { gte: since } },
      select: { createdAt: true, kind: true },
    });
    const seriesMap = new Map<string, { day: string; events: number; errors: number }>();
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const day = d.toISOString().slice(0, 10);
      seriesMap.set(day, { day, events: 0, errors: 0 });
    }
    for (const event of events) {
      const bucket = seriesMap.get(event.createdAt.toISOString().slice(0, 10));
      if (!bucket) continue;
      bucket.events += 1;
      if (event.kind === "ERROR") bucket.errors += 1;
    }
    const pii = presentPii(ctx.actor.role, row.user);
    return ok({
      item: {
        id: row.id,
        provider: fromPrismaProvider(row.provider),
        status: fromPrismaStatus(row.status),
        displayName: row.displayName,
        scopes: row.scopes,
        errorMessage: row.errorMessage,
        lastSyncedAt: row.lastSyncedAt?.toISOString() ?? null,
        connectedAt: row.connectedAt?.toISOString() ?? null,
        tokenExpiresAt: row.tokenExpiresAt?.toISOString() ?? null,
        owner: { id: row.user.id, email: pii.email, name: pii.name },
        logs: row.events.map((event) => ({
          id: event.id,
          kind: event.kind,
          label: event.label,
          createdAt: event.createdAt.toISOString(),
        })),
        series: [...seriesMap.values()],
      },
    });
  }

  if (method === "POST" && id) {
    need(ctx.actor, "connectors.write");
    const action = ctx.parts[2];
    const body = reasonSchema.parse(await readJson(ctx.request).catch(() => ({})));
    const row = await prisma.connectorAccount.findUnique({ where: { id } });
    if (!row) throw new AdminHttpError(404, "NOT_FOUND", "Connector not found");
    if (action === "disconnect") {
      await prisma.connectorAccount.update({
        where: { id },
        data: {
          status: "DISCONNECTED",
          accessTokenEnc: null,
          refreshTokenEnc: null,
          tokenExpiresAt: null,
        },
      });
    } else if (action === "reconnect") {
      await prisma.connectorAccount.update({
        where: { id },
        data: { status: "EXPIRED", errorMessage: "Reconnect required by admin" },
      });
    } else {
      throw new AdminHttpError(400, "INVALID", "Unknown action");
    }
    await audit(ctx, `connectors.${action}`, "connector", id, {
      reason: body.reason,
      before: { status: row.status },
    });
    return ok({});
  }

  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

export async function handleBrandKits(ctx: Ctx, method: string) {
  need(ctx.actor, "brand.read");
  const id = ctx.parts[1];
  if (method === "GET" && !id) {
    const query = parseListQuery(ctx.url);
    const where: Prisma.BrandKitWhereInput = query.q
      ? { name: { contains: query.q, mode: "insensitive" } }
      : {};
    const [total, rows] = await Promise.all([
      prisma.brandKit.count({ where }),
      prisma.brandKit.findMany({
        where,
        orderBy: { updatedAt: query.dir },
        skip: offsetOf(query),
        take: query.pageSize,
        include: { user: { select: { id: true, email: true, name: true } } },
      }),
    ]);
    return ok({
      items: rows.map((row) => {
        const pii = presentPii(ctx.actor.role, row.user);
        return {
          id: row.id,
          name: row.name,
          published: row.published,
          availability: row.availability,
          trashedAt: row.trashedAt?.toISOString() ?? null,
          updatedAt: row.updatedAt.toISOString(),
          owner: { id: row.user.id, email: pii.email, name: pii.name },
        };
      }),
      meta: listMeta(total, query),
    });
  }
  if (method === "GET" && id) {
    const row = await prisma.brandKit.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, name: true } },
        revisions: { orderBy: { createdAt: "desc" }, take: 12 },
      },
    });
    if (!row) throw new AdminHttpError(404, "NOT_FOUND", "Brand kit not found");
    const pii = presentPii(ctx.actor.role, row.user);
    return ok({
      item: {
        id: row.id,
        name: row.name,
        colors: row.colors,
        fonts: row.fonts,
        logos: row.logos.map((logo) => (logo.length > 120 ? `${logo.slice(0, 32)}…` : logo)),
        published: row.published,
        availability: row.availability,
        owner: { id: row.user.id, email: pii.email, name: pii.name },
        revisions: row.revisions.map((rev) => ({
          id: rev.id,
          createdAt: rev.createdAt.toISOString(),
        })),
      },
    });
  }
  if (method === "PATCH" && id) {
    need(ctx.actor, "brand.write");
    const body = z
      .object({
        name: z.string().trim().min(1).max(80).optional(),
        published: z.boolean().optional(),
        availability: z.enum(["private", "unlisted", "public"]).optional(),
        reason: z.string().optional(),
      })
      .parse(await readJson(ctx.request));
    const before = await prisma.brandKit.findUnique({ where: { id } });
    if (!before) throw new AdminHttpError(404, "NOT_FOUND", "Brand kit not found");
    await prisma.brandKitRevision.create({
      data: {
        brandKitId: id,
        actorId: ctx.actor.id,
        snapshot: {
          name: before.name,
          colors: before.colors,
          fonts: before.fonts,
          published: before.published,
          availability: before.availability,
        } as Prisma.InputJsonValue,
      },
    });
    const updated = await prisma.brandKit.update({
      where: { id },
      data: {
        name: body.name,
        published: body.published,
        availability: body.availability,
      },
    });
    await audit(ctx, "brand.update", "brandKit", id, {
      reason: body.reason,
      before: { name: before.name, published: before.published },
      after: { name: updated.name, published: updated.published },
    });
    return ok({ item: { id, name: updated.name, published: updated.published } });
  }
  if (method === "POST" && id && ctx.parts[2] === "save-as-skill") {
    need(ctx.actor, "brand.write");
    const brand = await prisma.brandKit.findUnique({ where: { id } });
    if (!brand) throw new AdminHttpError(404, "NOT_FOUND", "Brand kit not found");
    const prompt = `Brand kit: ${brand.name}\nUse this brand kit for colors, type, and visual tone.`;
    const style = await prisma.personalStyle.create({
      data: {
        userId: brand.userId,
        name: brand.name.slice(0, 80),
        description: `Brand kit skill for ${brand.name}`,
        prompt,
        published: brand.published,
        availability: brand.availability,
      },
    });
    await audit(ctx, "brand.saveAsSkill", "brandKit", id, { after: { styleId: style.id } });
    return ok({ item: { id: style.id, name: style.name } });
  }
  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

export async function handleSkills(ctx: Ctx, method: string) {
  need(ctx.actor, "brand.read");
  const id = ctx.parts[1];
  if (method === "GET" && !id) {
    const query = parseListQuery(ctx.url);
    const where: Prisma.PersonalStyleWhereInput = query.q
      ? { name: { contains: query.q, mode: "insensitive" } }
      : {};
    const [total, rows] = await Promise.all([
      prisma.personalStyle.count({ where }),
      prisma.personalStyle.findMany({
        where,
        orderBy: { updatedAt: query.dir },
        skip: offsetOf(query),
        take: query.pageSize,
        include: { user: { select: { id: true, email: true, name: true } } },
      }),
    ]);
    return ok({
      items: rows.map((row) => {
        const pii = presentPii(ctx.actor.role, row.user);
        return {
          id: row.id,
          name: row.name,
          kind: row.kind,
          published: row.published,
          availability: row.availability,
          command: row.command,
          trashedAt: row.trashedAt?.toISOString() ?? null,
          updatedAt: row.updatedAt.toISOString(),
          owner: { id: row.user.id, email: pii.email, name: pii.name },
        };
      }),
      meta: listMeta(total, query),
    });
  }
  if (method === "GET" && id) {
    const row = await prisma.personalStyle.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, name: true } },
        revisions: { orderBy: { createdAt: "desc" }, take: 12 },
      },
    });
    if (!row) throw new AdminHttpError(404, "NOT_FOUND", "Skill not found");
    const pii = presentPii(ctx.actor.role, row.user);
    return ok({
      item: {
        ...row,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
        owner: { id: row.user.id, email: pii.email, name: pii.name },
        user: undefined,
        revisions: row.revisions.map((rev) => ({
          id: rev.id,
          createdAt: rev.createdAt.toISOString(),
          snapshot: rev.snapshot,
        })),
      },
    });
  }
  if (method === "PATCH" && id) {
    need(ctx.actor, "brand.write");
    const body = z
      .object({
        name: z.string().trim().min(1).max(80).optional(),
        prompt: z.string().trim().min(1).max(8000).optional(),
        description: z.string().max(400).nullable().optional(),
        published: z.boolean().optional(),
        availability: z.enum(["private", "unlisted", "public"]).optional(),
        reason: z.string().optional(),
      })
      .parse(await readJson(ctx.request));
    const before = await prisma.personalStyle.findUnique({ where: { id } });
    if (!before) throw new AdminHttpError(404, "NOT_FOUND", "Skill not found");
    await prisma.personalStyleRevision.create({
      data: {
        styleId: id,
        actorId: ctx.actor.id,
        snapshot: {
          name: before.name,
          prompt: before.prompt,
          published: before.published,
        } as Prisma.InputJsonValue,
      },
    });
    const updated = await prisma.personalStyle.update({
      where: { id },
      data: {
        name: body.name,
        prompt: body.prompt,
        description: body.description,
        published: body.published,
        availability: body.availability,
      },
    });
    await audit(ctx, "skills.update", "skill", id, {
      reason: body.reason,
      before: { name: before.name, published: before.published },
      after: { name: updated.name, published: updated.published },
    });
    return ok({ item: { id: updated.id } });
  }
  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

export async function handleStyles(ctx: Ctx, method: string) {
  need(ctx.actor, "styles.read");
  if (method === "GET") {
    const chips = await listStyleChips();
    return ok({
      items: chips.map((chip) => ({
        key: chip.key,
        enabled: chip.enabled,
        sortOrder: chip.sortOrder,
        themes: chip.themes.map((theme) => ({
          id: theme.id,
          themeKey: theme.themeKey,
          title: theme.title,
          prompt: theme.prompt,
          enabled: theme.enabled,
          sortOrder: theme.sortOrder,
        })),
        catalogFallback: STYLE_FALLBACK(chip.key),
      })),
    });
  }
  if (method === "PATCH") {
    need(ctx.actor, "styles.write");
    const body = z
      .object({
        key: z.string(),
        enabled: z.boolean().optional(),
        sortOrder: z.number().int().optional(),
        themes: z
          .array(
            z.object({
              themeKey: z.string(),
              title: z.record(z.string(), z.string()),
              prompt: z.record(z.string(), z.string()),
              enabled: z.boolean().optional(),
              sortOrder: z.number().int().optional(),
            }),
          )
          .max(THEME_LIMIT)
          .optional(),
        reason: z.string().optional(),
      })
      .parse(await readJson(ctx.request));
    if (!isStyleChipKey(body.key)) {
      throw new AdminHttpError(400, "INVALID", "Unknown style chip");
    }
    await listStyleChips();
    const before = await prisma.styleChipConfig.findUnique({
      where: { key: body.key },
      include: { themes: true },
    });
    await prisma.styleChipConfig.update({
      where: { key: body.key },
      data: { enabled: body.enabled, sortOrder: body.sortOrder },
    });
    if (body.themes) {
      if (body.themes.length > THEME_LIMIT) {
        throw new AdminHttpError(400, "INVALID", `Max ${THEME_LIMIT} themes`);
      }
      await prisma.styleChipTheme.deleteMany({ where: { chipKey: body.key } });
      await prisma.styleChipTheme.createMany({
        data: body.themes.map((theme, index) => ({
          chipKey: body.key,
          themeKey: theme.themeKey,
          title: theme.title,
          prompt: theme.prompt,
          enabled: theme.enabled ?? true,
          sortOrder: theme.sortOrder ?? index,
        })),
      });
    }
    await audit(ctx, "styles.update", "styleChip", body.key, {
      reason: body.reason,
      before,
      after: body,
    });
    return ok({});
  }
  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

function STYLE_FALLBACK(key: string) {
  return isStyleChipKey(key) ? key : null;
}

export async function handleJobs(ctx: Ctx, method: string) {
  need(ctx.actor, "jobs.read");
  const id = ctx.parts[1];
  if (method === "GET" && !id) {
    const query = parseListQuery(ctx.url);
    const status = ctx.url.searchParams.get("status");
    const userId = ctx.url.searchParams.get("userId");
    const modelId = ctx.url.searchParams.get("modelId");
    const from = parseDate(ctx.url.searchParams.get("from"));
    const to = parseDate(ctx.url.searchParams.get("to"));
    const where: Prisma.GenerationJobWhereInput = {
      AND: [
        query.q
          ? {
              OR: [
                { topic: { contains: query.q, mode: "insensitive" } },
                { id: query.q },
              ],
            }
          : {},
        status ? { status: status as never } : {},
        userId ? { userId } : {},
        modelId ? { modelId } : {},
        from ? { createdAt: { gte: from } } : {},
        to ? { createdAt: { lte: to } } : {},
      ],
    };
    const [total, rows] = await Promise.all([
      prisma.generationJob.count({ where }),
      prisma.generationJob.findMany({
        where,
        orderBy: { createdAt: query.dir },
        skip: offsetOf(query),
        take: query.pageSize,
        include: { user: { select: { id: true, email: true, name: true } } },
      }),
    ]);
    return ok({
      items: rows.map((row) => {
        const pii = presentPii(ctx.actor.role, row.user);
        return {
          id: row.id,
          status: row.status,
          kind: row.kind,
          modelId: row.modelId,
          topic: row.topic,
          retryCount: row.retryCount,
          durationMs: row.durationMs,
          tokensIn: row.tokensIn,
          tokensOut: row.tokensOut,
          costUsd: row.costUsd,
          error: row.error,
          createdAt: row.createdAt.toISOString(),
          owner: { id: row.user.id, email: pii.email, name: pii.name },
        };
      }),
      meta: listMeta(total, query),
    });
  }
  if (method === "POST" && id && ctx.parts[2] === "retry") {
    need(ctx.actor, "jobs.write");
    const job = await prisma.generationJob.findUnique({ where: { id } });
    if (!job) throw new AdminHttpError(404, "NOT_FOUND", "Job not found");
    const updated = await prisma.generationJob.update({
      where: { id },
      data: { status: "RETRYING", retryCount: { increment: 1 } },
    });
    await audit(ctx, "jobs.retry", "job", id, {
      before: { status: job.status },
      after: { status: updated.status, retryCount: updated.retryCount },
    });
    return ok({
      item: updated,
      note: "Generation currently runs in the user's studio session. Retry marks the job; the user must regenerate to execute it.",
    });
  }
  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

export async function handleFeedback(ctx: Ctx, method: string) {
  need(ctx.actor, "reports.read");
  if (method !== "GET") throw new AdminHttpError(405, "METHOD", "Unsupported");
  const query = parseListQuery(ctx.url);
  const where: Prisma.FeedbackWhereInput = query.q
    ? {
        OR: [
          { message: { contains: query.q, mode: "insensitive" } },
          { reason: { contains: query.q, mode: "insensitive" } },
          { user: { email: { contains: query.q, mode: "insensitive" } } },
        ],
      }
    : {};
  const [total, rows] = await Promise.all([
    prisma.feedback.count({ where }),
    prisma.feedback.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: offsetOf(query),
      take: query.pageSize,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            acquisitionSource: true,
            productRating: true,
          },
        },
      },
    }),
  ]);
  return ok({
    items: rows.map((row) => {
      const pii = presentPii(ctx.actor.role, row.user);
      return {
        id: row.id,
        reason: row.reason,
        sentiment: row.sentiment,
        message: row.message,
        attachments: row.attachments.length,
        createdAt: row.createdAt.toISOString(),
        owner: { id: row.user.id, email: pii.email, name: pii.name },
        acquisitionSource: row.user.acquisitionSource,
        productRating: row.user.productRating,
      };
    }),
    meta: listMeta(total, query),
  });
}

export async function handleReports(ctx: Ctx, method: string) {
  need(ctx.actor, "reports.read");
  const id = ctx.parts[1];
  if (method === "GET" && !id) {
    const query = parseListQuery(ctx.url);
    const status = ctx.url.searchParams.get("status") ?? "OPEN";
    const reports = await prisma.report.findMany({
      where: {
        AND: [
          status !== "all" ? { status: status as never } : {},
          query.q
            ? {
                OR: [
                  { reason: { contains: query.q, mode: "insensitive" } },
                  { targetId: query.q },
                ],
              }
            : {},
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { reporter: { select: { email: true, name: true } } },
    });
    const feedback = await prisma.feedback.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { user: { select: { email: true, name: true } } },
    });
    const items = [
      ...reports.map((row) => ({
        id: row.id,
        source: "report" as const,
        status: row.status,
        targetKind: row.targetKind,
        targetId: row.targetId,
        reason: row.reason,
        details: row.details,
        createdAt: row.createdAt.toISOString(),
        reporter: presentPii(ctx.actor.role, row.reporter ?? {}),
      })),
      ...feedback.map((row) => ({
        id: row.id,
        source: "feedback" as const,
        status: "OPEN",
        targetKind: "FEEDBACK",
        targetId: row.id,
        reason: row.reason ?? row.sentiment ?? "feedback",
        details: row.message,
        createdAt: row.createdAt.toISOString(),
        reporter: presentPii(ctx.actor.role, row.user),
      })),
    ];
    return ok({ items, meta: { total: items.length, page: 1, pageSize: items.length, pageCount: 1 } });
  }
  if (method === "POST" && !id) {
    need(ctx.actor, "reports.write");
    const body = z
      .object({
        targetKind: z.enum(["PUBLIC_WORK", "CANVAS", "USER", "ASSET", "FEEDBACK"]),
        targetId: z.string(),
        reason: z.string().trim().min(2).max(200),
        details: z.string().max(2000).optional(),
      })
      .parse(await readJson(ctx.request));
    const row = await prisma.report.create({
      data: { ...body, reporterId: ctx.actor.id },
    });
    await audit(ctx, "reports.create", "report", row.id, { after: body });
    return ok({ item: row });
  }
  if (method === "POST" && id) {
    need(ctx.actor, "reports.write");
    const action = ctx.parts[2];
    const body = reasonSchema.parse(await readJson(ctx.request).catch(() => ({})));
    if (action !== "resolve" && action !== "reject") {
      throw new AdminHttpError(400, "INVALID", "Unknown action");
    }
    const existing = await prisma.report.findUnique({ where: { id } });
    if (!existing) {
      throw new AdminHttpError(404, "NOT_FOUND", "Report not found");
    }
    const updated = await prisma.report.update({
      where: { id },
      data: {
        status: action === "resolve" ? "RESOLVED" : "REJECTED",
        resolution: body.reason ?? action,
        resolvedAt: new Date(),
        resolverId: ctx.actor.id,
      },
    });
    await audit(ctx, `reports.${action}`, "report", id, {
      reason: body.reason,
      before: { status: existing.status },
      after: { status: updated.status },
    });
    return ok({ item: { id, status: updated.status } });
  }
  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

export async function handleAnalytics(ctx: Ctx, method: string) {
  need(ctx.actor, "analytics.read");
  const period = ctx.url.searchParams.get("period") ?? "30d";
  const days = period === "7d" ? 7 : period === "90d" ? 90 : 30;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const [users, jobs, success, connectors, storage, signups] = await Promise.all([
    prisma.user.count(),
    prisma.generationJob.count({ where: { createdAt: { gte: since } } }),
    prisma.generationJob.count({
      where: { createdAt: { gte: since }, status: "SUCCESS" },
    }),
    prisma.connectorAccount.groupBy({
      by: ["status"],
      _count: true,
    }),
    prisma.mediaAsset.aggregate({ _sum: { bytes: true }, where: { trashedAt: null } }),
    prisma.user.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true, lastSignedInAt: true },
    }),
  ]);
  const retained = signups.filter(
    (row) =>
      row.lastSignedInAt &&
      row.lastSignedInAt.getTime() - row.createdAt.getTime() > 24 * 60 * 60 * 1000,
  ).length;
  const payload = {
    users,
    generations: jobs,
    successRate: jobs === 0 ? 0 : success / jobs,
    retention: signups.length === 0 ? 0 : retained / signups.length,
    storageBytes: storage._sum.bytes ?? 0,
    connectors: connectors.map((row) => ({ status: row.status, count: row._count })),
    phased: {
      cost:
        "Token and USD cost stay null until the upstream generator reports usage.",
    },
  };
  if (ctx.url.searchParams.get("export") === "csv") {
    const csv = toCsv([
      {
        users,
        generations: jobs,
        successRate: payload.successRate,
        retention: payload.retention,
        storageBytes: payload.storageBytes,
      },
    ]);
    return new Response(csv, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": "attachment; filename=analytics.csv",
      },
    });
  }
  if (method !== "GET") throw new AdminHttpError(405, "METHOD", "Unsupported");
  return ok(payload);
}

export async function handleSettings(ctx: Ctx, method: string) {
  need(ctx.actor, "settings.read");
  if (method === "GET") {
    return ok({ settings: await getAppSettings() });
  }
  if (method === "PATCH") {
    need(ctx.actor, "settings.write");
    const body = z
      .object({
        maintenanceMode: z.boolean().optional(),
        galleryRequireModeration: z.boolean().optional(),
        dailyGenerationLimit: z.number().int().min(1).max(10000).optional(),
        maxAssetsPerUser: z.number().int().min(1).max(10000).optional(),
        supportEmail: z.string().email().optional(),
        reason: z.string().optional(),
      })
      .parse(await readJson(ctx.request));
    const before = await getAppSettings();
    const { reason, ...patch } = body;
    const settings = await saveAppSettings(patch);
    await audit(ctx, "settings.update", "settings", "global", {
      reason,
      before,
      after: settings,
    });
    return ok({ settings });
  }
  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

export async function handleFlags(ctx: Ctx, method: string) {
  need(ctx.actor, "settings.read");
  const id = ctx.parts[1];
  if (method === "GET") {
    const items = await prisma.featureFlag.findMany({ orderBy: { key: "asc" } });
    return ok({ items });
  }
  if (method === "POST") {
    need(ctx.actor, "settings.write");
    const body = z
      .object({
        key: z.string().trim().min(2).max(60),
        description: z.string().max(240).optional(),
        enabled: z.boolean().optional(),
        roles: z.array(z.string()).optional(),
        userIds: z.array(z.string()).optional(),
      })
      .parse(await readJson(ctx.request));
    const item = await prisma.featureFlag.upsert({
      where: { key: body.key },
      create: {
        key: body.key,
        description: body.description,
        enabled: body.enabled ?? false,
        roles: body.roles ?? [],
        userIds: body.userIds ?? [],
      },
      update: {
        description: body.description,
        enabled: body.enabled,
        roles: body.roles,
        userIds: body.userIds,
      },
    });
    await audit(ctx, "flags.upsert", "flag", item.id, { after: item });
    return ok({ item });
  }
  if (method === "DELETE" && id) {
    need(ctx.actor, "settings.write");
    await prisma.featureFlag.delete({ where: { id } });
    await audit(ctx, "flags.delete", "flag", id);
    return ok({});
  }
  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

export async function handleAudit(ctx: Ctx, method: string) {
  need(ctx.actor, "audit.read");
  if (method !== "GET") throw new AdminHttpError(405, "METHOD", "Unsupported");
  const query = parseListQuery(ctx.url);
  const actorId = ctx.url.searchParams.get("actorId");
  const action = ctx.url.searchParams.get("action");
  const entityKind = ctx.url.searchParams.get("entityKind");
  const from = parseDate(ctx.url.searchParams.get("from"));
  const to = parseDate(ctx.url.searchParams.get("to"));
  const where: Prisma.AdminAuditLogWhereInput = {
    AND: [
      actorId ? { actorId } : {},
      action ? { action: { contains: action, mode: "insensitive" } } : {},
      entityKind ? { entityKind } : {},
      from ? { createdAt: { gte: from } } : {},
      to ? { createdAt: { lte: to } } : {},
      query.q
        ? {
            OR: [
              { action: { contains: query.q, mode: "insensitive" } },
              { entityId: query.q },
            ],
          }
        : {},
    ],
  };
  const [total, rows] = await Promise.all([
    prisma.adminAuditLog.count({ where }),
    prisma.adminAuditLog.findMany({
      where,
      orderBy: { createdAt: query.dir },
      skip: offsetOf(query),
      take: ctx.url.searchParams.get("export") === "csv" ? 1000 : query.pageSize,
      include: { actor: { select: { email: true, name: true, id: true } } },
    }),
  ]);
  const items = rows.map((row) => ({
    id: row.id,
    createdAt: row.createdAt.toISOString(),
    action: row.action,
    entityKind: row.entityKind,
    entityId: row.entityId,
    reason: row.reason,
    before: row.before,
    after: row.after,
    ip: hasPermission(ctx.actor.role, "pii.full") ? row.ip : null,
    userAgent: row.userAgent,
    actor: {
      id: row.actor.id,
      ...presentPii(ctx.actor.role, row.actor),
    },
  }));
  if (ctx.url.searchParams.get("export") === "csv") {
    need(ctx.actor, "audit.export");
    const csv = toCsv(
      items.map((row) => ({
        createdAt: row.createdAt,
        actor: row.actor.email,
        action: row.action,
        entityKind: row.entityKind,
        entityId: row.entityId,
        reason: row.reason,
      })),
    );
    return new Response(csv, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": "attachment; filename=audit.csv",
      },
    });
  }
  return ok({ items, meta: listMeta(total, query) });
}
