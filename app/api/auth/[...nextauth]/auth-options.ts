import {
  getAuthProviderByNextAuthId,
  getConfiguredAuthProviders,
  linkOAuthAccount,
} from "@/lib/auth/oauth";
import { emailIsAdmin } from "@/lib/auth-role";
import { isStaffRole } from "@/lib/admin/roles";
import { prisma } from "@/lib/prisma";
import { type AuthOptions } from "next-auth";

enum UserRole {
  USER = "USER",
  ADMIN = "ADMIN",
  MODERATOR = "MODERATOR",
  SUPPORT = "SUPPORT",
  ANALYST = "ANALYST",
}

const MAX_AVATAR_DATA_URL = 450_000;

/** Session JWT is stored in cookies — never put data URLs or OAuth secrets in it. */
function cookieSafeImage(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (!/^https?:\/\//i.test(value)) return null;
  return value;
}

function isStoredAvatar(value: string): boolean {
  return (
    /^https?:\/\//i.test(value) ||
    /^data:image\/(png|jpe?g|webp);base64,/i.test(value)
  );
}

function slimJwt(token: Record<string, unknown>) {
  delete token.access_token;
  delete token.refresh_token;
  delete token.id_token;
  delete token.accessToken;
  delete token.refreshToken;
  delete token.idToken;
  const image = cookieSafeImage(token.image ?? token.picture);
  token.image = image;
  token.picture = image;
  return token;
}

export const authOptions: AuthOptions = {
  providers: getConfiguredAuthProviders().map((p) => p.createProvider()),
  pages: {
    signIn: "/",
  },
  session: {
    maxAge: 30 * 24 * 60 * 60,
    updateAge: 24 * 60 * 60,
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ account, profile }) {
      const provider = getAuthProviderByNextAuthId(account?.provider);
      if (!provider) return false;

      const email = provider.resolveEmail(profile);
      if (!email) return false;
      return true;
    },
    async jwt({ token, user, account, profile, trigger, session }) {
      if (trigger === "update" && session && token.id) {
        const data: { name?: string | null; image?: string | null } = {};

        if (typeof session.name === "string") {
          const name = session.name.trim();
          if (name && name.length <= 80) {
            data.name = name;
          }
        }
        if (session.name === null) {
          data.name = null;
        }

        if (session.image === null) {
          data.image = null;
        } else if (typeof session.image === "string") {
          const image = session.image.trim();
          if (!image) {
            data.image = null;
          } else if (isStoredAvatar(image) && image.length <= MAX_AVATAR_DATA_URL) {
            data.image = image;
          }
        }

        if (Object.keys(data).length > 0) {
          try {
            const updated = await prisma.user.update({
              where: { id: token.id as string },
              data,
              select: { name: true, image: true },
            });
            token.name = updated.name;
            const image = cookieSafeImage(updated.image);
            token.image = image;
            token.picture = image;
          } catch (err) {
            console.error("session update profile error:", err);
          }
        }
      }

      const provider = getAuthProviderByNextAuthId(account?.provider);
      if (provider) {
        const email = provider.resolveEmail(profile);
        if (!email) throw new Error("OAuth provider did not confirm this email");

        const dbUser = await linkOAuthAccount({
          email,
          name: user?.name,
          image: cookieSafeImage(user?.image),
        });
        token.id = dbUser.id;
        token.sub = dbUser.id;
        token.email = dbUser.email;
        token.name = dbUser.name;
        const image = cookieSafeImage(dbUser.image);
        token.image = image;
        token.picture = image;
        token.banned = false;
        try {
          await prisma.userSession.create({
            data: { userId: dbUser.id },
          });
        } catch (err) {
          console.error("session record error:", err);
        }
      }

      if (token.id) {
        const row = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: {
            role: true,
            email: true,
            name: true,
            image: true,
            bannedAt: true,
            sessionEpoch: true,
          },
        });
        if (!row) {
          token.banned = true;
          delete token.role;
        } else {
          const epoch = typeof token.sessionEpoch === "number" ? token.sessionEpoch : row.sessionEpoch;
          token.banned = Boolean(row.bannedAt) || epoch !== row.sessionEpoch;
          token.sessionEpoch = row.sessionEpoch;
          token.email = row.email;
          token.name = row.name;
          const image = cookieSafeImage(row.image);
          token.image = image;
          token.picture = image;
          const promoted = emailIsAdmin(row.email);
          const role = promoted
            ? UserRole.ADMIN
            : isStaffRole(row.role)
              ? (row.role as unknown as UserRole)
              : UserRole.USER;
          token.role = role;
          if (promoted && row.role !== "ADMIN") {
            try {
              await prisma.user.update({
                where: { id: token.id as string },
                data: { role: "ADMIN" },
              });
            } catch (err) {
              console.error("admin promote error:", err);
            }
          }
        }
      }
      return slimJwt(token as Record<string, unknown>) as typeof token;
    },
    async session({ session, token }) {
      if (token.banned) {
        return { ...session, user: undefined as never, expires: session.expires };
      }
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as unknown as UserRole;
        if (token.email) session.user.email = token.email;
        session.user.name = token.name ?? null;
        session.user.image = cookieSafeImage(token.picture ?? token.image);

        if (token.id) {
          const row = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { name: true, email: true, image: true },
          });
          if (row) {
            session.user.name = row.name;
            session.user.email = row.email;
            const image = row.image?.trim() ?? "";
            session.user.image = image || null;
          }
        }
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "development",
};
