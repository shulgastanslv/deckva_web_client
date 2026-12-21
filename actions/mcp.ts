"use server";

import { z } from "zod";

import type { ActionResult } from "@/lib/action-result";
import { requireUserId } from "@/lib/auth/session";
import { encryptSecret } from "@/lib/connectors/crypto";
import {
  callRemoteMcpTool,
  handshakeMcpServer,
  mcpResultText,
  type McpCatalog,
} from "@/lib/mcp/client";
import { assertSafeMcpUrl } from "@/lib/mcp/ssrf";
import { createMcpTokenValue } from "@/lib/mcp/tokens";
import { DECKVA_MCP_TOOLS } from "@/lib/mcp/server-tools";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/seo/og";
import type { Prisma } from "@/lib/generated/prisma/client";

export type McpTokenListItem = {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
};

export type McpServerListItem = {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  lastCheckedAt: string | null;
  lastError: string | null;
  catalog: McpCatalog | null;
};

function catalogOf(value: unknown): McpCatalog | null {
  if (!value || typeof value !== "object") return null;
  const row = value as McpCatalog;
  if (!Array.isArray(row.tools)) return null;
  return {
    tools: row.tools,
    resources: Array.isArray(row.resources) ? row.resources : [],
    prompts: Array.isArray(row.prompts) ? row.prompts : [],
  };
}

export async function getMcpOverview(): Promise<
  ActionResult<{
    endpoint: string;
    tools: Array<{ name: string; description: string }>;
    tokens: McpTokenListItem[];
    servers: McpServerListItem[];
  }>
> {
  const messages = await getMessages();
  const userId = await requireUserId();
  if (!userId) return { success: false, error: messages.errors.signIn };

  const [tokens, servers] = await Promise.all([
    prisma.mcpAccessToken.findMany({
      where: { userId, revokedAt: null },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.mcpRemoteServer.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: 20,
    }),
  ]);

  return {
    success: true,
    endpoint: `${SITE_URL}/api/mcp`,
    tools: DECKVA_MCP_TOOLS.map((tool) => ({
      name: tool.name,
      description: tool.description,
    })),
    tokens: tokens.map((row) => ({
      id: row.id,
      name: row.name,
      prefix: row.prefix,
      createdAt: row.createdAt.toISOString(),
      lastUsedAt: row.lastUsedAt?.toISOString() ?? null,
    })),
    servers: servers.map((row) => ({
      id: row.id,
      name: row.name,
      url: row.url,
      enabled: row.enabled,
      lastCheckedAt: row.lastCheckedAt?.toISOString() ?? null,
      lastError: row.lastError,
      catalog: catalogOf(row.catalog),
    })),
  };
}

const createTokenSchema = z.object({
  name: z.string().trim().min(1).max(60).default("MCP"),
});

export async function createMcpToken(
  input: z.input<typeof createTokenSchema> = {},
): Promise<ActionResult<{ token: string; item: McpTokenListItem }>> {
  const messages = await getMessages();
  const userId = await requireUserId();
  if (!userId) return { success: false, error: messages.errors.signIn };

  const parsed = createTokenSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: messages.errors.generic };

  const count = await prisma.mcpAccessToken.count({
    where: { userId, revokedAt: null },
  });
  if (count >= 8) {
    return { success: false, error: messages.errors.generic };
  }

  const created = createMcpTokenValue();
  const row = await prisma.mcpAccessToken.create({
    data: {
      userId,
      name: parsed.data.name,
      prefix: created.prefix,
      tokenHash: created.tokenHash,
    },
  });

  return {
    success: true,
    token: created.token,
    item: {
      id: row.id,
      name: row.name,
      prefix: row.prefix,
      createdAt: row.createdAt.toISOString(),
      lastUsedAt: null,
    },
  };
}

export async function revokeMcpToken(
  id: string,
): Promise<ActionResult> {
  const messages = await getMessages();
  const userId = await requireUserId();
  if (!userId) return { success: false, error: messages.errors.signIn };
  await prisma.mcpAccessToken.updateMany({
    where: { id, userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  return { success: true };
}

const addServerSchema = z.object({
  name: z.string().trim().min(1).max(60),
  url: z.string().trim().url().max(500),
  auth: z.string().trim().max(500).optional().nullable(),
});

export async function addMcpServer(
  input: z.input<typeof addServerSchema>,
): Promise<ActionResult<{ server: McpServerListItem }>> {
  const messages = await getMessages();
  const userId = await requireUserId();
  if (!userId) return { success: false, error: messages.errors.signIn };

  const parsed = addServerSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: messages.errors.generic };

  try {
    await assertSafeMcpUrl(parsed.data.url);
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : messages.errors.generic,
    };
  }

  const count = await prisma.mcpRemoteServer.count({ where: { userId } });
  if (count >= 8) return { success: false, error: messages.errors.generic };

  const auth = parsed.data.auth?.trim() || null;
  const row = await prisma.mcpRemoteServer.create({
    data: {
      userId,
      name: parsed.data.name,
      url: parsed.data.url,
      authEnc: auth
        ? encryptSecret(auth.toLowerCase().startsWith("bearer ") ? auth : `Bearer ${auth}`)
        : null,
    },
  });

  const refreshed = await refreshMcpServer(row.id);
  if (refreshed.success === false) {
    return {
      success: true,
      server: {
        id: row.id,
        name: row.name,
        url: row.url,
        enabled: row.enabled,
        lastCheckedAt: null,
        lastError: refreshed.error,
        catalog: null,
      },
    };
  }
  return refreshed;
}

export async function refreshMcpServer(
  id: string,
): Promise<ActionResult<{ server: McpServerListItem }>> {
  const messages = await getMessages();
  const userId = await requireUserId();
  if (!userId) return { success: false, error: messages.errors.signIn };

  const row = await prisma.mcpRemoteServer.findFirst({ where: { id, userId } });
  if (!row) return { success: false, error: messages.errors.generic };

  try {
    const catalog = await handshakeMcpServer({
      url: row.url,
      authEnc: row.authEnc,
    });
    const updated = await prisma.mcpRemoteServer.update({
      where: { id: row.id },
      data: {
        catalog: catalog as unknown as Prisma.InputJsonValue,
        lastCheckedAt: new Date(),
        lastError: null,
      },
    });
    return {
      success: true,
      server: {
        id: updated.id,
        name: updated.name,
        url: updated.url,
        enabled: updated.enabled,
        lastCheckedAt: updated.lastCheckedAt?.toISOString() ?? null,
        lastError: null,
        catalog,
      },
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : messages.errors.generic;
    await prisma.mcpRemoteServer.update({
      where: { id: row.id },
      data: { lastCheckedAt: new Date(), lastError: message },
    });
    return { success: false, error: message };
  }
}

export async function setMcpServerEnabled(
  id: string,
  enabled: boolean,
): Promise<ActionResult> {
  const messages = await getMessages();
  const userId = await requireUserId();
  if (!userId) return { success: false, error: messages.errors.signIn };
  await prisma.mcpRemoteServer.updateMany({
    where: { id, userId },
    data: { enabled },
  });
  return { success: true };
}

export async function removeMcpServer(id: string): Promise<ActionResult> {
  const messages = await getMessages();
  const userId = await requireUserId();
  if (!userId) return { success: false, error: messages.errors.signIn };
  await prisma.mcpRemoteServer.deleteMany({ where: { id, userId } });
  return { success: true };
}

const callSchema = z.object({
  serverId: z.string().trim().min(1),
  name: z.string().trim().min(1).max(120),
  argsJson: z.string().max(4000).default("{}"),
});

export async function callMcpServerTool(
  input: z.input<typeof callSchema>,
): Promise<ActionResult<{ text: string }>> {
  const messages = await getMessages();
  const userId = await requireUserId();
  if (!userId) return { success: false, error: messages.errors.signIn };

  const parsed = callSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: messages.errors.generic };

  const row = await prisma.mcpRemoteServer.findFirst({
    where: { id: parsed.data.serverId, userId },
  });
  if (!row) return { success: false, error: messages.errors.generic };

  let args: Record<string, unknown> = {};
  try {
    const decoded = JSON.parse(parsed.data.argsJson || "{}") as unknown;
    if (!decoded || typeof decoded !== "object" || Array.isArray(decoded)) {
      return { success: false, error: messages.errors.generic };
    }
    args = decoded as Record<string, unknown>;
  } catch {
    return { success: false, error: messages.errors.generic };
  }

  try {
    const result = await callRemoteMcpTool({
      url: row.url,
      authEnc: row.authEnc,
      name: parsed.data.name,
      args,
    });
    return { success: true, text: mcpResultText(result) || JSON.stringify(result) };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : messages.errors.generic,
    };
  }
}
