import { getAppSettings } from "@/lib/admin/settings";
import { prisma } from "@/lib/prisma";

export type GenerationQuota = {
  used: number;
  limit: number | null;
  remaining: number | null;
  unlimited: boolean;
  source: "user" | "global" | "admin";
};

function startOfUtcDay(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function getGenerationQuota(userId: string): Promise<GenerationQuota> {
  const [user, settings, used] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, generationLimit: true },
    }),
    getAppSettings(),
    prisma.generationJob.count({
      where: {
        userId,
        status: "SUCCESS",
        createdAt: { gte: startOfUtcDay() },
      },
    }),
  ]);

  if (!user) {
    return { used, limit: 0, remaining: 0, unlimited: false, source: "global" };
  }

  if (user.generationLimit != null) {
    const limit = Math.max(0, user.generationLimit);
    return {
      used,
      limit,
      remaining: Math.max(0, limit - used),
      unlimited: false,
      source: "user",
    };
  }

  if (user.role === "ADMIN") {
    return { used, limit: null, remaining: null, unlimited: true, source: "admin" };
  }

  const limit = Math.max(0, settings.dailyGenerationLimit);
  return {
    used,
    limit,
    remaining: Math.max(0, limit - used),
    unlimited: false,
    source: "global",
  };
}

export function generationLimitMessage(
  template: string,
  quota: GenerationQuota,
): string {
  return template
    .replace("{used}", String(quota.used))
    .replace("{limit}", String(quota.limit ?? 0));
}

export async function assertGenerationAllowed(userId: string): Promise<
  | { ok: true; quota: GenerationQuota }
  | { ok: false; quota: GenerationQuota }
> {
  const quota = await getGenerationQuota(userId);
  if (quota.unlimited) return { ok: true, quota };
  if ((quota.remaining ?? 0) <= 0) return { ok: false, quota };
  return { ok: true, quota };
}
