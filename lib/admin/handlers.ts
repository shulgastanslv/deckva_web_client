import { cookies } from "next/headers";
import { z } from "zod";

import { writeAudit } from "@/lib/admin/audit";
import { getDashboard } from "@/lib/admin/dashboard";
import {
  handleAnalytics,
  handleAssets,
  handleAudit,
  handleBrandKits,
  handleConnectors,
  handleFlags,
  handleFolders,
  handleGallery,
  handleJobs,
  handleFeedback,
  handleReports,
  handleSettings,
  handleSkills,
  handleStyles,
} from "@/lib/admin/handlers-rest";
import { AdminHttpError } from "@/lib/admin/errors";
import { requireStaff, type StaffActor } from "@/lib/admin/guard";
import { withIdempotency } from "@/lib/admin/idempotency";
import {
  decodeImpersonation,
  encodeImpersonation,
  IMPERSONATION_COOKIE,
} from "@/lib/admin/impersonation";
import { listMeta, offsetOf, parseListQuery } from "@/lib/admin/pagination";
import { presentPii } from "@/lib/admin/pii";
import {
  assertRateLimit,
  assertSameOrigin,
  clientIp,
  clientUa,
  readJson,
} from "@/lib/admin/request";
import {
  hasPermission,
  isAppRole,
  permissionsFor,
  type AdminPermission,
} from "@/lib/admin/roles";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";

type Ctx = {
  request: Request;
  url: URL;
  parts: string[];
  actor: StaffActor;
};

function ok(data: unknown, init?: ResponseInit) {
  return Response.json({ success: true, ...(data as object) }, init);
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

export async function handleAdminApi(
  request: Request,
  parts: string[],
): Promise<Response> {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const mutating = method !== "GET" && method !== "HEAD";

  if (parts[0] === "impersonate" && parts[1] === "status" && method === "GET") {
    const jar = await cookies();
    const payload = decodeImpersonation(jar.get(IMPERSONATION_COOKIE)?.value);
    if (!payload) return ok({ active: false });
    const target = await prisma.user.findUnique({
      where: { id: payload.targetId },
      select: { id: true, email: true, name: true },
    });
    return ok({
      active: true,
      target: target
        ? { id: target.id, email: target.email, name: target.name }
        : null,
    });
  }

  const actor = await requireStaff();
  const ctx: Ctx = { request, url, parts, actor };

  if (mutating) {
    assertSameOrigin(request);
    assertRateLimit(`${actor.id}:${clientIp(request) ?? "local"}`);
  }

  const resource = parts[0] ?? "me";

  if (resource === "me" && method === "GET") {
    return ok({
      actor: {
        id: actor.id,
        email: actor.email,
        name: actor.name,
        role: actor.role,
        permissions: permissionsFor(actor.role),
      },
    });
  }

  if (resource === "dashboard" && method === "GET") {
    need(actor, "dashboard.read");
    const data = await getDashboard(url.searchParams.get("period") ?? "7d");
    return ok(data);
  }

  if (resource === "search" && method === "GET") {
    return handleSearch(ctx);
  }

  if (resource === "views") return handleViews(ctx, method);
  if (resource === "users") return handleUsers(ctx, method);
  if (resource === "canvases") return handleCanvases(ctx, method);
  if (resource === "chats") return handleChats(ctx, method);
  if (resource === "library") {
    const { analyzeLibraryImages, publishLibraryImages } = await import(
      "@/lib/admin/library-fill"
    );
    if (method === "POST" && parts[1] === "analyze") {
      return ok(await analyzeLibraryImages(request, actor));
    }
    if (method === "POST" && parts[1] === "publish") {
      return ok(await publishLibraryImages(request, actor));
    }
    throw new AdminHttpError(404, "NOT_FOUND", "Unknown admin endpoint");
  }
  if (resource === "gallery") return handleGallery(ctx as never, method);
  if (resource === "assets") return handleAssets(ctx as never, method);
  if (resource === "folders") return handleFolders(ctx as never, method);
  if (resource === "connectors") return handleConnectors(ctx as never, method);
  if (resource === "brand-kits") return handleBrandKits(ctx as never, method);
  if (resource === "skills") return handleSkills(ctx as never, method);
  if (resource === "styles") return handleStyles(ctx as never, method);
  if (resource === "jobs") return handleJobs(ctx as never, method);
  if (resource === "reports") return handleReports(ctx as never, method);
  if (resource === "feedback") return handleFeedback(ctx as never, method);
  if (resource === "analytics") return handleAnalytics(ctx as never, method);
  if (resource === "settings") return handleSettings(ctx as never, method);
  if (resource === "flags") return handleFlags(ctx as never, method);
  if (resource === "audit") return handleAudit(ctx as never, method);
  if (resource === "impersonate") return handleImpersonate(ctx, method);

  throw new AdminHttpError(404, "NOT_FOUND", "Unknown admin endpoint");
}

async function handleSearch(ctx: Ctx) {
  const q = (ctx.url.searchParams.get("q") ?? "").trim();
  if (q.length < 2) return ok({ items: [] });
  const [users, canvases, works] = await Promise.all([
    hasPermission(ctx.actor.role, "users.read")
      ? prisma.user.findMany({
          where: {
            OR: [
              { email: { contains: q, mode: "insensitive" } },
              { name: { contains: q, mode: "insensitive" } },
              { id: q },
            ],
          },
          take: 6,
          select: { id: true, email: true, name: true },
        })
      : Promise.resolve([]),
    hasPermission(ctx.actor.role, "canvases.read")
      ? prisma.canvas.findMany({
          where: { title: { contains: q, mode: "insensitive" } },
          take: 6,
          select: { id: true, title: true },
        })
      : Promise.resolve([]),
    hasPermission(ctx.actor.role, "gallery.read")
      ? prisma.publicWork.findMany({
          where: { title: { contains: q, mode: "insensitive" } },
          take: 6,
          select: { id: true, title: true },
        })
      : Promise.resolve([]),
  ]);
  return ok({
    items: [
      ...users.map((row) => {
        const pii = presentPii(ctx.actor.role, row);
        return {
          kind: "user",
          id: row.id,
          href: `/admin/users?id=${row.id}`,
          label: pii.name || pii.email || row.id,
        };
      }),
      ...canvases.map((row) => ({
        kind: "canvas",
        id: row.id,
        href: `/admin/canvases?id=${row.id}`,
        label: row.title,
      })),
      ...works.map((row) => ({
        kind: "work",
        id: row.id,
        href: `/admin/gallery?id=${row.id}`,
        label: row.title,
      })),
    ],
  });
}

async function handleViews(ctx: Ctx, method: string) {
  const id = ctx.parts[1];
  if (method === "GET") {
    const resource = ctx.url.searchParams.get("resource") ?? "";
    const rows = await prisma.adminSavedView.findMany({
      where: { userId: ctx.actor.id, ...(resource ? { resource } : {}) },
      orderBy: { updatedAt: "desc" },
    });
    return ok({
      items: rows.map((row) => ({
        id: row.id,
        resource: row.resource,
        name: row.name,
        query: row.query,
      })),
    });
  }
  if (method === "POST") {
    const body = z
      .object({
        resource: z.string().trim().min(1).max(40),
        name: z.string().trim().min(1).max(80),
        query: z.record(z.string(), z.unknown()),
      })
      .parse(await readJson(ctx.request));
    const row = await prisma.adminSavedView.create({
      data: {
        userId: ctx.actor.id,
        resource: body.resource,
        name: body.name,
        query: body.query as Prisma.InputJsonValue,
      },
    });
    return ok({ item: row });
  }
  if (method === "DELETE" && id) {
    await prisma.adminSavedView.deleteMany({
      where: { id, userId: ctx.actor.id },
    });
    return ok({});
  }
  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

async function handleUsers(ctx: Ctx, method: string) {
  need(ctx.actor, "users.read");
  const id = ctx.parts[1];
  const action = ctx.parts[2];

  if (method === "GET" && !id) {
    const query = parseListQuery(ctx.url);
    const role = ctx.url.searchParams.get("role");
    const status = ctx.url.searchParams.get("status");
    const from = parseDate(ctx.url.searchParams.get("from"));
    const to = parseDate(ctx.url.searchParams.get("to"));
    const where: Prisma.UserWhereInput = {
      AND: [
        query.q
          ? {
              OR: [
                { email: { contains: query.q, mode: "insensitive" } },
                { name: { contains: query.q, mode: "insensitive" } },
                { id: query.q },
              ],
            }
          : {},
        role && isAppRole(role) ? { role } : {},
        status === "blocked" ? { bannedAt: { not: null } } : {},
        status === "active" ? { bannedAt: null } : {},
        from ? { createdAt: { gte: from } } : {},
        to ? { createdAt: { lte: to } } : {},
      ],
    };
    const orderBy = {
      [query.sort === "email" || query.sort === "name" || query.sort === "role"
        ? query.sort
        : query.sort === "lastSignedInAt"
          ? "lastSignedInAt"
          : "createdAt"]: query.dir,
    } as Prisma.UserOrderByWithRelationInput;
    const [total, rows] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy,
        skip: offsetOf(query),
        take: query.pageSize,
        select: {
          id: true,
          email: true,
          name: true,
          image: true,
          role: true,
          bannedAt: true,
          lastSignedInAt: true,
          createdAt: true,
          generationLimit: true,
          acquisitionSource: true,
          acquisitionNote: true,
          acquisitionAnsweredAt: true,
          productRating: true,
          productRatingMessage: true,
          productRatedAt: true,
          _count: {
            select: { canvases: true, mediaAssets: true, publicWorks: true },
          },
        },
      }),
    ]);
    return ok({
      items: rows.map((row) => {
        const pii = presentPii(ctx.actor.role, row);
        return {
          id: row.id,
          email: pii.email,
          name: pii.name,
          image: row.image?.startsWith("http") ? row.image : null,
          role: row.role,
          bannedAt: row.bannedAt?.toISOString() ?? null,
          lastSignedInAt: row.lastSignedInAt?.toISOString() ?? null,
          createdAt: row.createdAt.toISOString(),
          generationLimit: row.generationLimit,
          acquisitionSource: row.acquisitionSource,
          acquisitionNote: row.acquisitionNote,
          acquisitionAnsweredAt: row.acquisitionAnsweredAt?.toISOString() ?? null,
          productRating: row.productRating,
          productRatingMessage: row.productRatingMessage,
          productRatedAt: row.productRatedAt?.toISOString() ?? null,
          counts: row._count,
        };
      }),
      meta: listMeta(total, query),
    });
  }

  if (method === "GET" && id && !action) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        sessions: { orderBy: { createdAt: "desc" }, take: 20 },
        canvases: {
          orderBy: { updatedAt: "desc" },
          take: 12,
          select: { id: true, title: true, isPublic: true, trashedAt: true, updatedAt: true },
        },
        mediaAssets: {
          orderBy: { updatedAt: "desc" },
          take: 12,
          select: { id: true, name: true, mimeType: true, bytes: true, trashedAt: true },
        },
      },
    });
    if (!user) throw new AdminHttpError(404, "NOT_FOUND", "User not found");
    const pii = presentPii(ctx.actor.role, user);
    const { getGenerationQuota } = await import("@/lib/generation-limit");
    const quota = await getGenerationQuota(user.id);
    return ok({
      item: {
        id: user.id,
        email: pii.email,
        name: pii.name,
        image: user.image?.startsWith("http") ? user.image : null,
        role: user.role,
        bannedAt: user.bannedAt?.toISOString() ?? null,
        blockedReason: user.blockedReason,
        lastSignedInAt: user.lastSignedInAt?.toISOString() ?? null,
        createdAt: user.createdAt.toISOString(),
        generationLimit: user.generationLimit,
        acquisitionSource: user.acquisitionSource,
        acquisitionNote: user.acquisitionNote,
        acquisitionAnsweredAt: user.acquisitionAnsweredAt?.toISOString() ?? null,
        productRating: user.productRating,
        productRatingMessage: user.productRatingMessage,
        productRatedAt: user.productRatedAt?.toISOString() ?? null,
        ratingDismissedAt: user.ratingDismissedAt?.toISOString() ?? null,
        quota,
        sessions: user.sessions.map((session) => ({
          id: session.id,
          createdAt: session.createdAt.toISOString(),
          lastSeenAt: session.lastSeenAt.toISOString(),
          ip: hasPermission(ctx.actor.role, "pii.full") ? session.ip : null,
          userAgent: session.userAgent,
          revokedAt: session.revokedAt?.toISOString() ?? null,
        })),
        canvases: user.canvases,
        assets: user.mediaAssets,
      },
    });
  }

  if (method === "POST" && id === "bulk") {
    need(ctx.actor, "users.write");
    const body = reasonSchema
      .extend({
        action: z.enum(["block", "unblock"]),
        ids: z.array(z.string()).min(1).max(100),
      })
      .parse(await readJson(ctx.request));
    if (body.action === "block" && body.confirm !== "BLOCK") {
      throw new AdminHttpError(400, "CONFIRM", "Type BLOCK to confirm bulk block");
    }
    return withIdempotency(ctx.request.headers.get("idempotency-key"), async () => {
      const bannedAt = body.action === "block" ? new Date() : null;
      await prisma.user.updateMany({
        where: { id: { in: body.ids }, role: { not: "ADMIN" } },
        data: {
          bannedAt,
          blockedReason: body.action === "block" ? body.reason ?? "bulk block" : null,
          sessionEpoch: { increment: 1 },
        },
      });
      await audit(ctx, `users.bulk.${body.action}`, "user", null, {
        reason: body.reason,
        after: { ids: body.ids },
      });
      return { success: true, count: body.ids.length };
    }).then((data) => Response.json(data));
  }

  if (method === "POST" && id && action) {
    const raw = await readJson(ctx.request).catch(() => ({}));
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new AdminHttpError(404, "NOT_FOUND", "User not found");

    if (action === "limit") {
      need(ctx.actor, "users.write");
      const parsed = z
        .object({
          generationLimit: z.number().int().min(0).max(10000).nullable(),
          reason: z.string().optional(),
        })
        .parse(raw);
      const updated = await prisma.user.update({
        where: { id },
        data: { generationLimit: parsed.generationLimit },
      });
      await audit(ctx, "users.limit", "user", id, {
        reason: parsed.reason,
        before: { generationLimit: user.generationLimit },
        after: { generationLimit: updated.generationLimit },
      });
      return ok({ item: { id, generationLimit: updated.generationLimit } });
    }

    if (action === "role") {
      need(ctx.actor, "users.role");
      const parsed = z
        .object({ role: z.enum(["USER", "ADMIN", "MODERATOR", "SUPPORT", "ANALYST"]), reason: z.string().optional() })
        .parse(raw);
      const updated = await prisma.user.update({
        where: { id },
        data: { role: parsed.role },
      });
      await audit(ctx, "users.role", "user", id, {
        reason: parsed.reason,
        before: { role: user.role },
        after: { role: updated.role },
      });
      return ok({ item: { id, role: updated.role } });
    }

    const body = reasonSchema.parse(raw);

    if (action === "block" || action === "unblock") {
      need(ctx.actor, "users.write");
      if (user.role === "ADMIN" && action === "block") {
        throw new AdminHttpError(400, "INVALID", "Cannot block an admin");
      }
      const updated = await prisma.user.update({
        where: { id },
        data: {
          bannedAt: action === "block" ? new Date() : null,
          blockedReason: action === "block" ? body.reason ?? "blocked" : null,
          sessionEpoch: { increment: 1 },
        },
      });
      if (action === "block") {
        await prisma.userSession.updateMany({
          where: { userId: id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
      await audit(ctx, `users.${action}`, "user", id, {
        reason: body.reason,
        before: { bannedAt: user.bannedAt },
        after: { bannedAt: updated.bannedAt },
      });
      return ok({ item: { id, bannedAt: updated.bannedAt } });
    }

    if (action === "reset") {
      need(ctx.actor, "users.write");
      await prisma.user.update({
        where: { id },
        data: { sessionEpoch: { increment: 1 } },
      });
      await prisma.userSession.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await audit(ctx, "users.reset", "user", id, { reason: body.reason });
      return ok({});
    }

    if (action === "impersonate") {
      need(ctx.actor, "users.impersonate");
      if (user.bannedAt) {
        throw new AdminHttpError(400, "INVALID", "Cannot impersonate a blocked user");
      }
      const log = await writeAudit({
        actorId: ctx.actor.id,
        action: "users.impersonate.start",
        entityKind: "user",
        entityId: id,
        reason: body.reason ?? "support impersonation",
        ip: clientIp(ctx.request),
        userAgent: clientUa(ctx.request),
        after: { targetId: id },
      });
      const token = encodeImpersonation({
        actorId: ctx.actor.id,
        targetId: id,
        auditId: log.id,
        exp: Date.now() + 60 * 60 * 1000,
      });
      const jar = await cookies();
      jar.set(IMPERSONATION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60,
      });
      return ok({ redirect: "/studio" });
    }
  }

  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

async function handleImpersonate(ctx: Ctx, method: string) {
  if (method === "POST" && ctx.parts[1] === "stop") {
    const jar = await cookies();
    const payload = decodeImpersonation(jar.get(IMPERSONATION_COOKIE)?.value);
    jar.set(IMPERSONATION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
    if (payload) {
      await writeAudit({
        actorId: ctx.actor.id,
        action: "users.impersonate.stop",
        entityKind: "user",
        entityId: payload.targetId,
        ip: clientIp(ctx.request),
        userAgent: clientUa(ctx.request),
      });
    }
    return ok({ redirect: "/admin/users" });
  }
  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

async function handleCanvases(ctx: Ctx, method: string) {
  need(ctx.actor, "canvases.read");
  const id = ctx.parts[1];
  const action = ctx.parts[2];

  if (method === "GET" && !id) {
    const query = parseListQuery(ctx.url);
    const status = ctx.url.searchParams.get("status");
    const visibility = ctx.url.searchParams.get("visibility");
    const owner = ctx.url.searchParams.get("owner");
    const where: Prisma.CanvasWhereInput = {
      AND: [
        query.q
          ? {
              OR: [
                { title: { contains: query.q, mode: "insensitive" } },
                { id: query.q },
              ],
            }
          : {},
        owner ? { userId: owner } : {},
        status === "trashed" ? { trashedAt: { not: null } } : {},
        status === "active" ? { trashedAt: null } : {},
        status === "blocked" ? { blockedAt: { not: null } } : {},
        visibility === "public" ? { isPublic: true } : {},
        visibility === "private" ? { isPublic: false } : {},
      ],
    };
    const [total, rows] = await Promise.all([
      prisma.canvas.count({ where }),
      prisma.canvas.findMany({
        where,
        orderBy: { [query.sort === "title" ? "title" : "updatedAt"]: query.dir },
        skip: offsetOf(query),
        take: query.pageSize,
        select: {
          id: true,
          title: true,
          isPublic: true,
          trashedAt: true,
          blockedAt: true,
          updatedAt: true,
          createdAt: true,
          user: { select: { id: true, email: true, name: true } },
          _count: { select: { chatSessions: true } },
        },
      }),
    ]);
    return ok({
      items: rows.map((row) => {
        const pii = presentPii(ctx.actor.role, row.user);
        return {
          id: row.id,
          title: row.title,
          isPublic: row.isPublic,
          trashedAt: row.trashedAt?.toISOString() ?? null,
          blockedAt: row.blockedAt?.toISOString() ?? null,
          updatedAt: row.updatedAt.toISOString(),
          createdAt: row.createdAt.toISOString(),
          chats: row._count.chatSessions,
          owner: { id: row.user.id, email: pii.email, name: pii.name },
        };
      }),
      meta: listMeta(total, query),
    });
  }

  if (method === "GET" && id) {
    const canvas = await prisma.canvas.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        isPublic: true,
        trashedAt: true,
        blockedAt: true,
        blockedReason: true,
        createdAt: true,
        updatedAt: true,
        canvasJSON: true,
        user: { select: { id: true, email: true, name: true } },
        chatSessions: {
          orderBy: { updatedAt: "desc" },
          take: 20,
          select: { id: true, title: true, archivedAt: true, updatedAt: true },
        },
        trashObjects: {
          orderBy: { trashedAt: "desc" },
          take: 40,
          select: {
            id: true,
            label: true,
            kind: true,
            objectKey: true,
            trashedAt: true,
          },
        },
      },
    });
    if (!canvas) throw new AdminHttpError(404, "NOT_FOUND", "Canvas not found");
    const pii = presentPii(ctx.actor.role, canvas.user);
    const json = canvas.canvasJSON as { objects?: unknown[] } | null;
    return ok({
      item: {
        ...canvas,
        createdAt: canvas.createdAt.toISOString(),
        updatedAt: canvas.updatedAt.toISOString(),
        trashedAt: canvas.trashedAt?.toISOString() ?? null,
        blockedAt: canvas.blockedAt?.toISOString() ?? null,
        owner: { id: canvas.user.id, email: pii.email, name: pii.name },
        objectCount: Array.isArray(json?.objects) ? json.objects.length : 0,
        trashObjects: canvas.trashObjects.map((row) => ({
          id: row.id,
          label: row.label,
          kind: row.kind,
          objectKey: row.objectKey,
          trashedAt: row.trashedAt.toISOString(),
        })),
        canvasJSON: undefined,
        previewNote: "Read-only snapshot: object count only, full document stays on the canvas row.",
      },
    });
  }

  if (method === "POST" && id === "bulk") {
    need(ctx.actor, "canvases.write");
    const body = reasonSchema
      .extend({
        action: z.enum(["delete", "restore", "block"]),
        ids: z.array(z.string()).min(1).max(100),
      })
      .parse(await readJson(ctx.request));
    if (body.action === "delete" && body.confirm !== "DELETE") {
      throw new AdminHttpError(400, "CONFIRM", "Type DELETE to confirm");
    }
    if (body.action === "restore") {
      await prisma.canvas.updateMany({
        where: { id: { in: body.ids } },
        data: { trashedAt: null },
      });
    } else if (body.action === "block") {
      await prisma.canvas.updateMany({
        where: { id: { in: body.ids } },
        data: { blockedAt: new Date(), blockedReason: body.reason ?? "moderated" },
      });
    } else {
      await prisma.canvas.updateMany({
        where: { id: { in: body.ids } },
        data: { trashedAt: new Date() },
      });
    }
    await audit(ctx, `canvases.bulk.${body.action}`, "canvas", null, {
      reason: body.reason,
      after: { ids: body.ids },
    });
    return ok({ count: body.ids.length });
  }

  if (method === "POST" && id && action) {
    need(ctx.actor, "canvases.write");
    const body = reasonSchema.parse(await readJson(ctx.request).catch(() => ({})));
    const canvas = await prisma.canvas.findUnique({ where: { id } });
    if (!canvas) throw new AdminHttpError(404, "NOT_FOUND", "Canvas not found");
    if (action === "restore") {
      await prisma.canvas.update({ where: { id }, data: { trashedAt: null } });
    } else if (action === "delete") {
      await prisma.canvas.update({ where: { id }, data: { trashedAt: new Date() } });
    } else if (action === "block") {
      await prisma.canvas.update({
        where: { id },
        data: { blockedAt: new Date(), blockedReason: body.reason ?? "moderated" },
      });
    } else if (action === "unblock") {
      await prisma.canvas.update({
        where: { id },
        data: { blockedAt: null, blockedReason: null },
      });
    } else if (action === "purge") {
      if (body.confirm !== canvas.title) {
        throw new AdminHttpError(400, "CONFIRM", "Type the canvas title to purge");
      }
      await prisma.canvas.delete({ where: { id } });
    } else {
      throw new AdminHttpError(400, "INVALID", "Unknown action");
    }
    await audit(ctx, `canvases.${action}`, "canvas", id, {
      reason: body.reason,
      before: { trashedAt: canvas.trashedAt, blockedAt: canvas.blockedAt },
    });
    return ok({});
  }

  throw new AdminHttpError(405, "METHOD", "Unsupported");
}

async function handleChats(ctx: Ctx, method: string) {
  need(ctx.actor, "canvases.read");
  if (method !== "GET") throw new AdminHttpError(405, "METHOD", "Unsupported");
  const id = ctx.parts[1];
  if (id) {
    const session = await prisma.canvasChatSession.findUnique({
      where: { id },
      include: {
        canvas: { select: { id: true, title: true, userId: true } },
        messages: { orderBy: { createdAt: "asc" }, take: 200 },
      },
    });
    if (!session) throw new AdminHttpError(404, "NOT_FOUND", "Chat not found");
    return ok({
      item: {
        id: session.id,
        title: session.title,
        canvas: session.canvas,
        archivedAt: session.archivedAt?.toISOString() ?? null,
        messages: session.messages.map((message) => ({
          id: message.id,
          role: message.role,
          content: message.content,
          createdAt: message.createdAt.toISOString(),
        })),
      },
    });
  }
  const query = parseListQuery(ctx.url);
  const where: Prisma.CanvasChatSessionWhereInput = query.q
    ? { title: { contains: query.q, mode: "insensitive" } }
    : {};
  const [total, rows] = await Promise.all([
    prisma.canvasChatSession.count({ where }),
    prisma.canvasChatSession.findMany({
      where,
      orderBy: { updatedAt: query.dir },
      skip: offsetOf(query),
      take: query.pageSize,
      include: {
        canvas: {
          select: {
            id: true,
            title: true,
            user: { select: { id: true, email: true, name: true } },
          },
        },
        _count: { select: { messages: true } },
      },
    }),
  ]);
  return ok({
    items: rows.map((row) => {
      const pii = presentPii(ctx.actor.role, row.canvas.user);
      return {
        id: row.id,
        title: row.title,
        archivedAt: row.archivedAt?.toISOString() ?? null,
        updatedAt: row.updatedAt.toISOString(),
        messages: row._count.messages,
        canvas: { id: row.canvas.id, title: row.canvas.title },
        owner: { id: row.canvas.user.id, email: pii.email, name: pii.name },
      };
    }),
    meta: listMeta(total, query),
  });
}
