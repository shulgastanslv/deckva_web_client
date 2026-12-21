import { prisma } from "@/lib/prisma";
import {
  callRemoteMcpTool,
  mcpResultText,
  type McpCatalog,
} from "@/lib/mcp/client";

const READ_TOOL = /^(search|get|list|fetch|read|query|find|lookup)/i;

function catalogOf(value: unknown): McpCatalog | null {
  if (!value || typeof value !== "object") return null;
  const row = value as McpCatalog;
  if (!Array.isArray(row.tools)) return null;
  return row;
}

function argsForTopic(
  schema: Record<string, unknown> | undefined,
  topic: string,
): Record<string, unknown> | null {
  const props = schema?.properties;
  if (!props || typeof props !== "object") return { query: topic };
  const keys = Object.keys(props as Record<string, unknown>);
  const preferred = ["query", "q", "topic", "search", "text", "prompt"].find(
    (key) => keys.includes(key),
  );
  if (preferred) return { [preferred]: topic };
  if (keys.length === 1) return { [keys[0]]: topic };
  return null;
}

/** Pull short read-only notes from the user's connected MCP servers. */
export async function withMcpGenerationContext(
  userId: string,
  topic: string,
): Promise<string> {
  const servers = await prisma.mcpRemoteServer.findMany({
    where: { userId, enabled: true },
    orderBy: { updatedAt: "desc" },
    take: 4,
  });
  if (servers.length === 0) return topic;

  const notes: string[] = [];
  for (const server of servers) {
    const catalog = catalogOf(server.catalog);
    if (!catalog) continue;
    const tool = catalog.tools.find((item) => {
      const readOnly = item.annotations?.readOnlyHint === true;
      return readOnly || READ_TOOL.test(item.name);
    });
    if (!tool) continue;
    const args = argsForTopic(tool.inputSchema, topic.slice(0, 400));
    if (!args) continue;
    try {
      const result = await callRemoteMcpTool({
        url: server.url,
        authEnc: server.authEnc,
        name: tool.name,
        args,
      });
      const text = mcpResultText(result).trim();
      if (text) notes.push(`${server.name} / ${tool.name}:\n${text}`);
    } catch {
      // Generation continues if a remote server is down.
    }
    if (notes.join("\n").length > 3500) break;
  }

  if (notes.length === 0) return topic;
  return `${topic}\n\nContext from connected MCP servers:\n${notes.join("\n\n")}`.slice(
    0,
    6000,
  );
}
