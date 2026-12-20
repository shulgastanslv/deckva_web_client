import { STYLE_CHIP_THEME_CATALOG } from "@/lib/studio/style-chip-theme-catalog";
import { STYLE_KEYS, type StyleKey } from "@/lib/studio/style-keys";
import { prisma } from "@/lib/prisma";

const THEME_LIMIT = 15;

export async function ensureStyleChipCatalog() {
  const existing = await prisma.styleChipConfig.findMany({
    select: { key: true },
  });
  const known = new Set(existing.map((row) => row.key));
  const missing = STYLE_KEYS.filter((key) => !known.has(key));
  if (missing.length === 0) return;

  await prisma.$transaction(
    missing.map((key) =>
      prisma.styleChipConfig.create({
        data: {
          key,
          enabled: true,
          sortOrder: STYLE_KEYS.indexOf(key),
          themes: {
            create: (STYLE_CHIP_THEME_CATALOG[key] ?? [])
              .slice(0, THEME_LIMIT)
              .map((theme, themeIndex) => ({
                themeKey: theme.key,
                title: theme.title,
                prompt: theme.prompt,
                enabled: true,
                sortOrder: themeIndex,
              })),
          },
        },
      }),
    ),
  );
}

export async function listStyleChips() {
  await ensureStyleChipCatalog();
  return prisma.styleChipConfig.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      themes: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export function isStyleChipKey(value: string): value is StyleKey {
  return (STYLE_KEYS as readonly string[]).includes(value);
}

export { THEME_LIMIT };
