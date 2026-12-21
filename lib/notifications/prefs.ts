import { z } from "zod";

export const notifyPrefsSchema = z.object({
  enabled: z.boolean().optional().default(true),
  generation: z.boolean().optional().default(true),
  publish: z.boolean().optional().default(true),
  product: z.boolean().optional().default(true),
});

export type NotifyPrefs = z.infer<typeof notifyPrefsSchema>;

export const NOTIFY_DEFAULTS: NotifyPrefs = {
  enabled: true,
  generation: true,
  publish: true,
  product: true,
};

export type NotifyKind = "generation" | "publish" | "product";

export function parseNotifyPrefs(raw: unknown): NotifyPrefs {
  const parsed = notifyPrefsSchema.safeParse(
    raw && typeof raw === "object" ? raw : {},
  );
  if (!parsed.success) return NOTIFY_DEFAULTS;
  return { ...NOTIFY_DEFAULTS, ...parsed.data };
}

export function notifyKindAllowed(prefs: NotifyPrefs, kind: NotifyKind): boolean {
  if (!prefs.enabled) return false;
  return prefs[kind];
}
