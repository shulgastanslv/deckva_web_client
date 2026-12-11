/** Public support contact for Help center / FAB. */
export const SUPPORT_EMAIL = "shulgastanslv@gmail.com" as const;

export function supportMailto(subject?: string): string {
  const base = `mailto:${SUPPORT_EMAIL}`;
  if (!subject?.trim()) return base;
  return `${base}?subject=${encodeURIComponent(subject.trim())}`;
}
