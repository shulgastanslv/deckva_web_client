import { HeaderName } from "@/lib/keys";

/** Header names injected by `proxy.ts` after verifying the NextAuth JWT. */
export const AUTH_USER_ID_HEADER = HeaderName.authUserId;
export const AUTH_USER_ROLE_HEADER = HeaderName.authUserRole;
export const PATHNAME_HEADER = HeaderName.pathname;
