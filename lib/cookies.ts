/** Tiny client cookie helpers (path `/`, 1y, SameSite=Lax). */

const YEAR = 60 * 60 * 24 * 365;

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${encodeURIComponent(name)}=`;
  for (const part of document.cookie.split(";")) {
    const row = part.trim();
    if (row.startsWith(prefix)) {
      return decodeURIComponent(row.slice(prefix.length));
    }
  }
  return null;
}

export function setCookie(
  name: string,
  value: string,
  options?: { maxAge?: number },
): void {
  if (typeof document === "undefined") return;
  const maxAge = options?.maxAge ?? YEAR;
  document.cookie = [
    `${encodeURIComponent(name)}=${encodeURIComponent(value)}`,
    "path=/",
    `max-age=${maxAge}`,
    "SameSite=Lax",
  ].join("; ");
}

export function removeCookie(name: string): void {
  setCookie(name, "", { maxAge: 0 });
}
