import { createHash, randomBytes } from "crypto";

import { prisma } from "@/lib/prisma";

const TOKEN_PREFIX = "dvk_";

export function hashMcpToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createMcpTokenValue(): { token: string; prefix: string; tokenHash: string } {
  const token = `${TOKEN_PREFIX}${randomBytes(24).toString("base64url")}`;
  return {
    token,
    prefix: token.slice(0, 12),
    tokenHash: hashMcpToken(token),
  };
}

export async function resolveMcpBearer(
  authorization: string | null,
): Promise<{ userId: string; tokenId: string } | null> {
  const raw = authorization?.trim() ?? "";
  const token = raw.toLowerCase().startsWith("bearer ")
    ? raw.slice(7).trim()
    : "";
  if (!token.startsWith(TOKEN_PREFIX) || token.length < 20) return null;

  const row = await prisma.mcpAccessToken.findUnique({
    where: { tokenHash: hashMcpToken(token) },
    select: {
      id: true,
      userId: true,
      revokedAt: true,
      user: { select: { bannedAt: true } },
    },
  });
  if (!row || row.revokedAt || row.user.bannedAt) return null;

  void prisma.mcpAccessToken
    .update({
      where: { id: row.id },
      data: { lastUsedAt: new Date() },
    })
    .catch(() => undefined);

  return { userId: row.userId, tokenId: row.id };
}
