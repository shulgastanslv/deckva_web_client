import { getCookie, setCookie } from "@/lib/cookies";

export const COOKIES_ACK_COOKIE = "deckva.cookiesAck";

export function hasAcceptedCookies(): boolean {
  return getCookie(COOKIES_ACK_COOKIE) === "1";
}

export function markCookiesAccepted(): void {
  setCookie(COOKIES_ACK_COOKIE, "1");
}
