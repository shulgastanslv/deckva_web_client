import { prisma } from "@/lib/prisma";

export const DEFAULT_SETTINGS = {
  maintenanceMode: false,
  galleryRequireModeration: false,
  dailyGenerationLimit: 50,
  maxAssetsPerUser: 400,
  supportEmail: "support@deckva",
} as const;

export type AppSettings = {
  maintenanceMode: boolean;
  galleryRequireModeration: boolean;
  dailyGenerationLimit: number;
  maxAssetsPerUser: number;
  supportEmail: string;
};

let cache: { at: number; value: AppSettings } | null = null;

export async function getAppSettings(): Promise<AppSettings> {
  if (cache && Date.now() - cache.at < 15_000) return cache.value;
  const rows = await prisma.appSetting.findMany();
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  const value: AppSettings = {
    maintenanceMode: Boolean(map.maintenanceMode ?? DEFAULT_SETTINGS.maintenanceMode),
    galleryRequireModeration: Boolean(
      map.galleryRequireModeration ?? DEFAULT_SETTINGS.galleryRequireModeration,
    ),
    dailyGenerationLimit: Number(
      map.dailyGenerationLimit ?? DEFAULT_SETTINGS.dailyGenerationLimit,
    ),
    maxAssetsPerUser: Number(map.maxAssetsPerUser ?? DEFAULT_SETTINGS.maxAssetsPerUser),
    supportEmail: String(map.supportEmail ?? DEFAULT_SETTINGS.supportEmail),
  };
  cache = { at: Date.now(), value };
  return value;
}

export function invalidateSettingsCache() {
  cache = null;
}

export async function saveAppSettings(patch: Partial<AppSettings>) {
  const entries = Object.entries(patch);
  for (const [key, value] of entries) {
    await prisma.appSetting.upsert({
      where: { key },
      create: { key, value: value as never },
      update: { value: value as never },
    });
  }
  invalidateSettingsCache();
  return getAppSettings();
}
