export function formatBoardDate(iso: string, locale?: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const start = (value: Date) =>
    new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  const days = Math.round((start(now) - start(date)) / 86_400_000);
  try {
    if (days === 0 || days === 1) {
      const day = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
        -days,
        "day",
      );
      const time = new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
      return `${day}, ${time}`;
    }
    if (days > 1 && days < 7) {
      return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(-days, "day");
    }
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      ...(date.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }),
    }).format(date);
  } catch {
    return "";
  }
}

export function studioGreeting(_name?: string | null) {
  return "New carousel";
}
