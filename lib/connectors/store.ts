import { encryptSecret } from "@/lib/connectors/crypto";
import {
  fromPrismaEventKind,
  fromPrismaProvider,
  fromPrismaStatus,
  toPrismaProvider,
} from "@/lib/connectors/map";
import type {
  ConnectorAnalytics,
  ConnectorPeriod,
  ConnectorProviderId,
  ConnectorPublic,
  ConnectorSeriesPoint,
} from "@/lib/connectors/types";
import { CONNECTOR_PROVIDERS } from "@/lib/connectors/types";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { ConnectorEventKind } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

function emptyProviderStats() {
  return {
    connects: 0,
    disconnects: 0,
    imports: 0,
    publishes: 0,
    insights: 0,
    errors: 0,
    lastEventAt: null as string | null,
  };
}

export async function listConnectorPublic(
  userId: string,
): Promise<ConnectorPublic[]> {
  const rows = await prisma.connectorAccount.findMany({
    where: { userId },
  });
  const byProvider = new Map(
    rows.map((row) => [fromPrismaProvider(row.provider), row] as const),
  );

  return CONNECTOR_PROVIDERS.map((id) => {
    const row = byProvider.get(id);
    if (!row) {
      return {
        id,
        status: "disconnected" as const,
        displayName: null,
        avatarUrl: null,
        externalAccountId: null,
        scopes: [],
        connectedAt: null,
        lastSyncedAt: null,
        errorMessage: null,
        accountId: null,
      };
    }
    return {
      id,
      status: fromPrismaStatus(row.status),
      displayName: row.displayName,
      avatarUrl: row.avatarUrl,
      externalAccountId: row.externalAccountId,
      scopes: row.scopes,
      connectedAt: row.connectedAt?.toISOString() ?? null,
      lastSyncedAt: row.lastSyncedAt?.toISOString() ?? null,
      errorMessage: row.errorMessage,
      accountId: row.id,
    };
  });
}

export async function recordConnectorEvent(input: {
  userId: string;
  provider: ConnectorProviderId;
  kind: ConnectorEventKind;
  label?: string;
  meta?: Record<string, unknown>;
  connectorId?: string | null;
}) {
  return prisma.connectorEvent.create({
    data: {
      userId: input.userId,
      provider: toPrismaProvider(input.provider),
      kind: input.kind,
      label: input.label,
      meta: (input.meta ?? undefined) as Prisma.InputJsonValue | undefined,
      connectorId: input.connectorId ?? undefined,
    },
  });
}

export async function upsertConnectedAccount(input: {
  userId: string;
  provider: ConnectorProviderId;
  externalAccountId: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  scopes: string[];
  accessToken: string;
  refreshToken?: string | null;
  expiresInSeconds?: number | null;
  metadata?: Record<string, unknown>;
}) {
  const tokenExpiresAt =
    typeof input.expiresInSeconds === "number"
      ? new Date(Date.now() + input.expiresInSeconds * 1000)
      : null;

  const account = await prisma.connectorAccount.upsert({
    where: {
      userId_provider: {
        userId: input.userId,
        provider: toPrismaProvider(input.provider),
      },
    },
    create: {
      userId: input.userId,
      provider: toPrismaProvider(input.provider),
      status: "CONNECTED",
      externalAccountId: input.externalAccountId,
      displayName: input.displayName ?? null,
      avatarUrl: input.avatarUrl ?? null,
      scopes: input.scopes,
      accessTokenEnc: encryptSecret(input.accessToken),
      refreshTokenEnc: input.refreshToken
        ? encryptSecret(input.refreshToken)
        : null,
      tokenExpiresAt,
      metadata: (input.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
      connectedAt: new Date(),
      lastSyncedAt: new Date(),
      errorMessage: null,
    },
    update: {
      status: "CONNECTED",
      externalAccountId: input.externalAccountId,
      displayName: input.displayName ?? null,
      avatarUrl: input.avatarUrl ?? null,
      scopes: input.scopes,
      accessTokenEnc: encryptSecret(input.accessToken),
      refreshTokenEnc: input.refreshToken
        ? encryptSecret(input.refreshToken)
        : undefined,
      tokenExpiresAt,
      metadata: (input.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
      connectedAt: new Date(),
      lastSyncedAt: new Date(),
      errorMessage: null,
    },
  });

  await recordConnectorEvent({
    userId: input.userId,
    provider: input.provider,
    kind: "CONNECT",
    label: input.displayName ?? input.externalAccountId,
    connectorId: account.id,
    meta: { scopes: input.scopes },
  });

  return account;
}

export async function disconnectConnector(
  userId: string,
  provider: ConnectorProviderId,
) {
  const existing = await prisma.connectorAccount.findUnique({
    where: {
      userId_provider: {
        userId,
        provider: toPrismaProvider(provider),
      },
    },
  });
  if (!existing) return null;

  const updated = await prisma.connectorAccount.update({
    where: { id: existing.id },
    data: {
      status: "DISCONNECTED",
      accessTokenEnc: null,
      refreshTokenEnc: null,
      tokenExpiresAt: null,
      errorMessage: null,
    },
  });

  await recordConnectorEvent({
    userId,
    provider,
    kind: "DISCONNECT",
    label: existing.displayName ?? existing.externalAccountId ?? undefined,
    connectorId: existing.id,
  });

  return updated;
}

function periodDays(period: ConnectorPeriod): number {
  if (period === "7d") return 7;
  if (period === "90d") return 90;
  return 30;
}

function eventLatencyMs(meta: unknown): number {
  if (!meta || typeof meta !== "object") return 0;
  const value = (meta as { latencyMs?: unknown }).latencyMs;
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function buildSeries(
  events: Array<{ createdAt: Date; kind: string; meta: unknown }>,
  days: number,
): ConnectorSeriesPoint[] {
  const map = new Map<string, ConnectorSeriesPoint>();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const date = d.toISOString().slice(0, 10);
    map.set(date, { date, requests: 0, errors: 0, latencyMs: 0 });
  }
  const latencySum = new Map<string, number>();
  const latencyCount = new Map<string, number>();
  for (const event of events) {
    const key = event.createdAt.toISOString().slice(0, 10);
    const bucket = map.get(key);
    if (!bucket) continue;
    bucket.requests += 1;
    if (event.kind === "ERROR") bucket.errors += 1;
    const latency = eventLatencyMs(event.meta);
    if (latency > 0) {
      latencySum.set(key, (latencySum.get(key) ?? 0) + latency);
      latencyCount.set(key, (latencyCount.get(key) ?? 0) + 1);
    }
  }
  for (const [date, bucket] of map) {
    const count = latencyCount.get(date) ?? 0;
    bucket.latencyMs = count > 0 ? Math.round((latencySum.get(date) ?? 0) / count) : 0;
  }
  return [...map.values()];
}

export async function getConnectorAnalytics(
  userId: string,
  options?: { period?: ConnectorPeriod; provider?: ConnectorProviderId },
): Promise<ConnectorAnalytics> {
  const period = options?.period ?? "30d";
  const days = periodDays(period);
  const sincePeriod = new Date(Date.now() - days * 24 * 60 * 60_000);
  const since30 = new Date(Date.now() - 30 * 24 * 60 * 60_000);
  const since7 = new Date(Date.now() - 7 * 24 * 60 * 60_000);
  const providerFilter = options?.provider
    ? { provider: toPrismaProvider(options.provider) }
    : {};

  const [accounts, eventsPeriod, events30, recent] = await Promise.all([
    prisma.connectorAccount.findMany({
      where: { userId, ...providerFilter },
    }),
    prisma.connectorEvent.findMany({
      where: { userId, createdAt: { gte: sincePeriod }, ...providerFilter },
      orderBy: { createdAt: "asc" },
    }),
    prisma.connectorEvent.findMany({
      where: { userId, createdAt: { gte: since30 }, ...providerFilter },
      orderBy: { createdAt: "asc" },
    }),
    prisma.connectorEvent.findMany({
      where: { userId, ...providerFilter },
      orderBy: { createdAt: "desc" },
      take: 24,
    }),
  ]);

  const byProvider = Object.fromEntries(
    CONNECTOR_PROVIDERS.map((id) => [id, emptyProviderStats()]),
  ) as ConnectorAnalytics["byProvider"];

  for (const event of events30) {
    const provider = fromPrismaProvider(event.provider);
    const bucket = byProvider[provider];
    const kind = fromPrismaEventKind(event.kind);
    if (kind === "connect") bucket.connects += 1;
    if (kind === "disconnect") bucket.disconnects += 1;
    if (kind === "import" || kind === "sync") bucket.imports += 1;
    if (kind === "publish") bucket.publishes += 1;
    if (kind === "insights") bucket.insights += 1;
    if (kind === "error") bucket.errors += 1;
    bucket.lastEventAt = event.createdAt.toISOString();
  }

  const dayMap = new Map<string, number>();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    dayMap.set(d.toISOString().slice(0, 10), 0);
  }
  for (const event of events30) {
    if (event.createdAt < since7) continue;
    const key = event.createdAt.toISOString().slice(0, 10);
    if (dayMap.has(key)) dayMap.set(key, (dayMap.get(key) ?? 0) + 1);
  }

  const series = buildSeries(
    eventsPeriod.map((event) => ({
      createdAt: event.createdAt,
      kind: event.kind,
      meta: event.meta,
    })),
    days,
  );

  return {
    connectedCount: accounts.filter((a) => a.status === "CONNECTED").length,
    eventsLast7Days: events30.filter((e) => e.createdAt >= since7).length,
    eventsLast30Days: events30.length,
    byProvider,
    daily: [...dayMap.entries()].map(([date, count]) => ({ date, count })),
    recent: recent.map((event) => ({
      id: event.id,
      provider: fromPrismaProvider(event.provider),
      kind: fromPrismaEventKind(event.kind),
      label: event.label,
      createdAt: event.createdAt.toISOString(),
    })),
    period,
    series,
  };
}
