import { prisma } from "@/lib/prisma";

type DashboardPayload = {
  metrics: Record<string, number>;
  series: { day: string; users: number; generations: number; errors: number }[];
  events: unknown[];
  health: { db: boolean; connectorsError: number; failedJobs: number };
};

let cache: { at: number; key: string; value: DashboardPayload } | null = null;

function periodStart(period: string): Date {
  const days = period === "30d" ? 30 : period === "90d" ? 90 : 7;
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

export async function getDashboard(period: string): Promise<DashboardPayload> {
  const key = period;
  if (cache && cache.key === key && Date.now() - cache.at < 20_000) {
    return cache.value;
  }

  const since = periodStart(period);
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [
    users,
    active,
    acquisitions,
    ratings,
    feedback,
    trashedCanvases,
    trashedChats,
    trashedObjects,
    generations,
    errors,
    storage,
    connectors,
    connectorsError,
    failedJobs,
    recentUsers,
    recentJobs,
    audit,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { lastSignedInAt: { gte: dayAgo } } }),
    prisma.user.count({ where: { acquisitionAnsweredAt: { not: null } } }),
    prisma.user.count({ where: { productRatedAt: { not: null } } }),
    prisma.feedback.count(),
    prisma.canvas.count({ where: { trashedAt: { not: null } } }),
    prisma.canvasChatSession.count({ where: { archivedAt: { not: null } } }),
    prisma.canvasTrashObject.count(),
    prisma.generationJob.count({ where: { createdAt: { gte: since } } }),
    prisma.generationJob.count({
      where: { createdAt: { gte: since }, status: "FAILED" },
    }),
    prisma.mediaAsset.aggregate({
      _sum: { bytes: true },
      where: { trashedAt: null },
    }),
    prisma.connectorAccount.count({ where: { status: "CONNECTED" } }),
    prisma.connectorAccount.count({ where: { status: "ERROR" } }),
    prisma.generationJob.count({ where: { status: "FAILED" } }),
    prisma.user.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true },
    }),
    prisma.generationJob.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true, status: true },
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      select: {
        id: true,
        createdAt: true,
        action: true,
        entityKind: true,
        entityId: true,
        actor: { select: { email: true, name: true } },
      },
    }),
  ]);

  const days = period === "30d" ? 30 : period === "90d" ? 90 : 7;
  const series = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (days - 1 - i));
    const keyDay = d.toISOString().slice(0, 10);
    return { day: keyDay, users: 0, generations: 0, errors: 0 };
  });
  const byDay = new Map(series.map((row) => [row.day, row]));
  for (const row of recentUsers) {
    const bucket = byDay.get(row.createdAt.toISOString().slice(0, 10));
    if (bucket) bucket.users += 1;
  }
  for (const row of recentJobs) {
    const bucket = byDay.get(row.createdAt.toISOString().slice(0, 10));
    if (!bucket) continue;
    bucket.generations += 1;
    if (row.status === "FAILED") bucket.errors += 1;
  }

  let db = true;
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    db = false;
  }

  const value: DashboardPayload = {
    metrics: {
      users,
      active,
      acquisitions,
      ratings,
      feedback,
      trashedCanvases,
      trashedChats,
      trashedObjects,
      generations,
      errors,
      storageBytes: storage._sum.bytes ?? 0,
      connectors,
    },
    series,
    events: audit.map((row) => ({
      id: row.id,
      createdAt: row.createdAt.toISOString(),
      action: row.action,
      entityKind: row.entityKind,
      entityId: row.entityId,
      actor: row.actor.name || row.actor.email,
    })),
    health: { db, connectorsError, failedJobs },
  };
  cache = { at: Date.now(), key, value };
  return value;
}
