import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { decodeImpersonation, IMPERSONATION_COOKIE } from "@/lib/admin/impersonation";
import { isStaffRole } from "@/lib/admin/roles";

import {
  AUTH_USER_ID_HEADER,
  AUTH_USER_ROLE_HEADER,
  PATHNAME_HEADER,
} from "@/lib/auth/headers";
import {
  isAppLocale,
  localeCookieName,
  negotiateLocale,
} from "@/lib/i18n/config";
import { UrlParam } from "@/lib/keys";
/**
 * Verifies the session JWT once, injects user headers for Server Actions / RSC,
 * and redirects anonymous users away from studio.
 *
 * Landing and other public routes still run through proxy so actions can read
 * the same verified headers — spoofed x-deckva-* values are always stripped.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete(AUTH_USER_ID_HEADER);
  requestHeaders.delete(AUTH_USER_ROLE_HEADER);
  requestHeaders.set(PATHNAME_HEADER, pathname);

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
  });

  const banned = token?.banned === true;
  const userId =
    !banned &&
    ((typeof token?.id === "string" && token.id) ||
      (typeof token?.sub === "string" && token.sub) ||
      null);

  if (userId) {
    requestHeaders.set(AUTH_USER_ID_HEADER, userId);
    if (typeof token?.role === "string" && token.role) {
      requestHeaders.set(AUTH_USER_ROLE_HEADER, token.role);
    }
    const impersonation = decodeImpersonation(
      request.cookies.get(IMPERSONATION_COOKIE)?.value,
    );
    if (
      impersonation &&
      impersonation.actorId === userId &&
      isStaffRole(typeof token?.role === "string" ? token.role : null)
    ) {
      requestHeaders.set(AUTH_USER_ID_HEADER, impersonation.targetId);
    }
  }

  const needsAuth =
    pathname === "/studio" ||
    pathname.startsWith("/studio/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  if (needsAuth && !userId) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    url.searchParams.set(UrlParam.auth, "1");
    url.searchParams.set(UrlParam.callbackUrl, `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  // Landing is guests-only — signed-in users go to the studio.
  // Keep verify/reset so email links still resolve.
  if (
    userId &&
    (pathname === "/studio" || pathname.startsWith("/studio/")) &&
    !isStaffRole(typeof token?.role === "string" ? token.role : null)
  ) {
    try {
      const { getAppSettings } = await import("@/lib/admin/settings");
      const settings = await getAppSettings();
      if (settings.maintenanceMode) {
        const url = request.nextUrl.clone();
        url.pathname = "/maintenance";
        url.search = "";
        return NextResponse.redirect(url);
      }
    } catch {
      // Settings table may be missing until migrate; studio stays available.
    }
  }

  if (userId && pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/studio";
    const keep = [UrlParam.verify, UrlParam.reset] as const;
    for (const key of [...url.searchParams.keys()]) {
      if (!(keep as readonly string[]).includes(key)) url.searchParams.delete(key);
    }
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  // Persist UI locale from Accept-Language when the user has no preference yet.
  const existing = request.cookies.get(localeCookieName)?.value;
  if (!isAppLocale(existing)) {
    const locale = negotiateLocale(request.headers.get("accept-language"));
    response.cookies.set(localeCookieName, locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * All app navigations + Server Action POSTs, except NextAuth routes,
     * Next internals, and static files.
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
