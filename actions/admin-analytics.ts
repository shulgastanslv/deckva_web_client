"use server";

import { emailIsAdmin } from "@/lib/auth-role";
import { requireUserId } from "@/lib/auth/session";
import { messages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { isPlatformAdmin } from "@/lib/roles";
import { utcDayKey } from "@/lib/studio/generations";

type Result<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

async function requireAdminId(): Promise<string | null> {
  const userId = await requireUserId();
  if (!userId) return null;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, email: true },
  });
  if (!user) return null;
  if (isPlatformAdmin(user.role) || emailIsAdmin(user.email)) return user.id;
  return null;
}

function shiftUtcDay(dayKey: string, delta: number): string {
  const d = new Date(`${dayKey}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export type AnalyticsOverview = {
  today: number;
  week: number;
  month: number;
  total: number;
  activeUsersToday: number;
  activeUsersWeek: number;
  successRate: number;
  refunded: number;
  failed: number;
  avgSlides: number | null;
  avgDurationMs: number | null;
};

export type AnalyticsDayPoint = { dayKey: string; count: number; users: number };

export type AnalyticsUserRow = {
  userId: string;
  name: string | null;
  email: string;
  image: string | null;
  useCase: string | null;
  attribution: string | null;
  orgSize: string | null;
  total: number;
  today: number;
  week: number;
  lastAt: string | null;
};

export type AnalyticsModelRow = {
  modelId: string;
  count: number;
  users: number;
  share: number;
};

export type AnalyticsBreakdownRow = {
  key: string;
  count: number;
};

export type AnalyticsEventRow = {
  id: string;
  createdAt: string;
  status: string;
  modelId: string | null;
  projectId: string | null;
  slidesCount: number | null;
  aspectRatio: string | null;
  language: string | null;
  topic: string | null;
  durationMs: number | null;
  error: string | null;
  userId: string;
  userName: string | null;
  userEmail: string;
};

export async function getAdminGenerationAnalytics(input?: {
  daysBack?: number;
  eventsLimit?: number;
}): Promise<
  Result<{
    overview: AnalyticsOverview;
    days: AnalyticsDayPoint[];
    topUsers: AnalyticsUserRow[];
    models: AnalyticsModelRow[];
    byUseCase: AnalyticsBreakdownRow[];
    byAttribution: AnalyticsBreakdownRow[];
    byOrgSize: AnalyticsBreakdownRow[];
    byLanguage: AnalyticsBreakdownRow[];
    byAspect: AnalyticsBreakdownRow[];
    bySlides: AnalyticsBreakdownRow[];
    events: AnalyticsEventRow[];
  }>
> {
  try {
    if (!(await requireAdminId())) {
      return { success: false, error: messages.errors.adminsOnly };
    }

    const daysBack = Math.min(90, Math.max(7, input?.daysBack ?? 30));
    const eventsLimit = Math.min(100, Math.max(20, input?.eventsLimit ?? 40));
    const today = utcDayKey();
    const weekStart = shiftUtcDay(today, -6);
    const monthStart = shiftUtcDay(today, -29);
    const rangeStart = shiftUtcDay(today, -(daysBack - 1));
    const rangeStartDate = new Date(`${rangeStart}T00:00:00.000Z`);

    const [
      statusGroups,
      dayGroups,
      userDayGroups,
      modelGroups,
      languageGroups,
      aspectGroups,
      slidesGroups,
      recentEvents,
      usersWithOnboarding,
      agg,
    ] = await Promise.all([
      prisma.generationEvent.groupBy({
        by: ["status"],
        _count: { _all: true },
        where: { createdAt: { gte: rangeStartDate } },
      }),
      prisma.generationEvent.groupBy({
        by: ["dayKey"],
        where: { dayKey: { gte: rangeStart, lte: today }, status: "SUCCESS" },
        _count: { _all: true },
      }),
      prisma.generationEvent.groupBy({
        by: ["dayKey", "userId"],
        where: { dayKey: { gte: rangeStart, lte: today }, status: "SUCCESS" },
        _count: { _all: true },
      }),
      prisma.generationEvent.groupBy({
        by: ["modelId"],
        where: {
          createdAt: { gte: rangeStartDate },
          status: "SUCCESS",
          modelId: { not: null },
        },
        _count: { _all: true },
      }),
      prisma.generationEvent.groupBy({
        by: ["language"],
        where: {
          createdAt: { gte: rangeStartDate },
          status: "SUCCESS",
          language: { not: null },
        },
        _count: { _all: true },
      }),
      prisma.generationEvent.groupBy({
        by: ["aspectRatio"],
        where: {
          createdAt: { gte: rangeStartDate },
          status: "SUCCESS",
          aspectRatio: { not: null },
        },
        _count: { _all: true },
      }),
      prisma.generationEvent.groupBy({
        by: ["slidesCount"],
        where: {
          createdAt: { gte: rangeStartDate },
          status: "SUCCESS",
          slidesCount: { not: null },
        },
        _count: { _all: true },
      }),
      prisma.generationEvent.findMany({
        where: { createdAt: { gte: rangeStartDate } },
        orderBy: { createdAt: "desc" },
        take: eventsLimit,
        select: {
          id: true,
          createdAt: true,
          status: true,
          modelId: true,
          projectId: true,
          slidesCount: true,
          aspectRatio: true,
          language: true,
          topic: true,
          durationMs: true,
          error: true,
          userId: true,
          user: { select: { name: true, email: true } },
        },
      }),
      prisma.user.findMany({
        where: {
          generationEvents: {
            some: { createdAt: { gte: rangeStartDate } },
          },
        },
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          onboardingUseCase: true,
          onboardingAttribution: true,
          onboardingOrgSize: true,
        },
      }),
      prisma.generationEvent.aggregate({
        where: { createdAt: { gte: rangeStartDate }, status: "SUCCESS" },
        _avg: { slidesCount: true, durationMs: true },
        _count: { _all: true },
      }),
    ]);

    const countByStatus = Object.fromEntries(
      statusGroups.map((row) => [row.status, row._count._all]),
    ) as Record<string, number>;
    const success = countByStatus.SUCCESS ?? 0;
    const refunded = countByStatus.REFUNDED ?? 0;
    const failed = countByStatus.FAILED ?? 0;
    const attempts = success + refunded + failed;

    const dayCount = new Map(dayGroups.map((r) => [r.dayKey, r._count._all]));
    const usersByDay = new Map<string, Set<string>>();
    for (const row of userDayGroups) {
      const set = usersByDay.get(row.dayKey) ?? new Set();
      set.add(row.userId);
      usersByDay.set(row.dayKey, set);
    }

    const days: AnalyticsDayPoint[] = [];
    for (let i = 0; i < daysBack; i += 1) {
      const key = shiftUtcDay(rangeStart, i);
      days.push({
        dayKey: key,
        count: dayCount.get(key) ?? 0,
        users: usersByDay.get(key)?.size ?? 0,
      });
    }

    const todayCount = dayCount.get(today) ?? 0;
    const weekCount = days
      .filter((d) => d.dayKey >= weekStart)
      .reduce((sum, d) => sum + d.count, 0);
    const monthCount = days
      .filter((d) => d.dayKey >= monthStart)
      .reduce((sum, d) => sum + d.count, 0);

    const activeToday = usersByDay.get(today)?.size ?? 0;
    const weekUsers = new Set<string>();
    for (const [day, set] of usersByDay) {
      if (day >= weekStart) for (const id of set) weekUsers.add(id);
    }

    const totalsByUser = new Map<string, { total: number; today: number; week: number; lastAt: number }>();
    for (const row of userDayGroups) {
      const prev = totalsByUser.get(row.userId) ?? {
        total: 0,
        today: 0,
        week: 0,
        lastAt: 0,
      };
      prev.total += row._count._all;
      if (row.dayKey === today) prev.today += row._count._all;
      if (row.dayKey >= weekStart) prev.week += row._count._all;
      const dayTs = new Date(`${row.dayKey}T00:00:00.000Z`).getTime();
      if (dayTs > prev.lastAt) prev.lastAt = dayTs;
      totalsByUser.set(row.userId, prev);
    }

    const userById = new Map(usersWithOnboarding.map((u) => [u.id, u]));
    const topUsers: AnalyticsUserRow[] = [...totalsByUser.entries()]
      .sort((a, b) => b[1].total - a[1].total)
      .slice(0, 25)
      .map(([userId, stats]) => {
        const user = userById.get(userId);
        return {
          userId,
          name: user?.name ?? null,
          email: user?.email ?? userId,
          image: user?.image ?? null,
          useCase: user?.onboardingUseCase ?? null,
          attribution: user?.onboardingAttribution ?? null,
          orgSize: user?.onboardingOrgSize ?? null,
          total: stats.total,
          today: stats.today,
          week: stats.week,
          lastAt: stats.lastAt ? new Date(stats.lastAt).toISOString() : null,
        };
      });

    const modelTotal = modelGroups.reduce((sum, r) => sum + r._count._all, 0) || 1;
    const models: AnalyticsModelRow[] = modelGroups
      .map((row) => ({
        modelId: row.modelId || "unknown",
        count: row._count._all,
        users: 0,
        share: row._count._all / modelTotal,
      }))
      .sort((a, b) => b.count - a.count);

    const countMap = (rows: Array<{ key: string | null; count: number }>) =>
      rows
        .filter((r) => r.key)
        .map((r) => ({ key: r.key!, count: r.count }))
        .sort((a, b) => b.count - a.count);

    const byUseCaseMap = new Map<string, number>();
    const byAttributionMap = new Map<string, number>();
    const byOrgSizeMap = new Map<string, number>();
    for (const user of usersWithOnboarding) {
      const gens = totalsByUser.get(user.id)?.total ?? 0;
      if (gens <= 0) continue;
      if (user.onboardingUseCase) {
        byUseCaseMap.set(
          user.onboardingUseCase,
          (byUseCaseMap.get(user.onboardingUseCase) ?? 0) + gens,
        );
      }
      if (user.onboardingAttribution) {
        byAttributionMap.set(
          user.onboardingAttribution,
          (byAttributionMap.get(user.onboardingAttribution) ?? 0) + gens,
        );
      }
      if (user.onboardingOrgSize) {
        byOrgSizeMap.set(
          user.onboardingOrgSize,
          (byOrgSizeMap.get(user.onboardingOrgSize) ?? 0) + gens,
        );
      }
    }

    return {
      success: true,
      overview: {
        today: todayCount,
        week: weekCount,
        month: monthCount,
        total: success,
        activeUsersToday: activeToday,
        activeUsersWeek: weekUsers.size,
        successRate: attempts > 0 ? success / attempts : 1,
        refunded,
        failed,
        avgSlides: agg._avg.slidesCount,
        avgDurationMs: agg._avg.durationMs,
      },
      days,
      topUsers,
      models,
      byUseCase: [...byUseCaseMap.entries()]
        .map(([key, count]) => ({ key, count }))
        .sort((a, b) => b.count - a.count),
      byAttribution: [...byAttributionMap.entries()]
        .map(([key, count]) => ({ key, count }))
        .sort((a, b) => b.count - a.count),
      byOrgSize: [...byOrgSizeMap.entries()]
        .map(([key, count]) => ({ key, count }))
        .sort((a, b) => b.count - a.count),
      byLanguage: countMap(
        languageGroups.map((r) => ({
          key: r.language,
          count: r._count._all,
        })),
      ),
      byAspect: countMap(
        aspectGroups.map((r) => ({
          key: r.aspectRatio,
          count: r._count._all,
        })),
      ),
      bySlides: countMap(
        slidesGroups.map((r) => ({
          key: r.slidesCount != null ? String(r.slidesCount) : null,
          count: r._count._all,
        })),
      ),
      events: recentEvents.map((event) => ({
        id: event.id,
        createdAt: event.createdAt.toISOString(),
        status: event.status,
        modelId: event.modelId,
        projectId: event.projectId,
        slidesCount: event.slidesCount,
        aspectRatio: event.aspectRatio,
        language: event.language,
        topic: event.topic,
        durationMs: event.durationMs,
        error: event.error,
        userId: event.userId,
        userName: event.user.name,
        userEmail: event.user.email,
      })),
    };
  } catch (err) {
    console.error("getAdminGenerationAnalytics error:", err);
    return { success: false, error: "Couldn't load analytics" };
  }
}
