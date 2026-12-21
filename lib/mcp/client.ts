import { decryptSecret } from "@/lib/connectors/crypto";
import { assertSafeMcpUrl } from "@/lib/mcp/ssrf";
import { asRecord } from "@/lib/mcp/jsonrpc";

export type McpCatalog = {
  tools: Array<{
    name: string;
    description?: string;
    inputSchema?: Record<string, unknown>;
    annotations?: { readOnlyHint?: boolean };
  }>;
  resources: Array<{ uri: string; name?: string; description?: string }>;
  prompts: Array<{ name: string; description?: string }>;
};

type RpcResponse = {
  result?: unknown;
  error?: { message?: string };
};

const TIMEOUT_MS = 12_000;
const MAX_BYTES = 1_000_000;

function parseSse(text: string): unknown {
  const chunks = text
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim())
    .filter(Boolean);
  const last = chunks.at(-1);
  if (!last) throw new Error("Empty MCP stream");
  return JSON.parse(last) as unknown;
}

async function readBody(response: Response): Promise<unknown> {
  const buf = Buffer.from(await response.arrayBuffer());
  if (buf.byteLength > MAX_BYTES) throw new Error("MCP response is too large");
  const text = buf.toString("utf8");
  const type = response.headers.get("content-type") ?? "";
  if (type.includes("text/event-stream")) return parseSse(text);
  if (!text.trim()) return null;
  return JSON.parse(text) as unknown;
}

async function postRpc(input: {
  url: URL;
  auth: string | null;
  sessionId: string | null;
  body: unknown;
}): Promise<{ json: unknown; sessionId: string | null }> {
  await assertSafeMcpUrl(input.url.toString());
  const headers: Record<string, string> = {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
  };
  if (input.auth) headers.authorization = input.auth;
  if (input.sessionId) headers["mcp-session-id"] = input.sessionId;

  const response = await fetch(input.url, {
    method: "POST",
    headers,
    body: JSON.stringify(input.body),
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (response.status >= 300 && response.status < 400) {
    throw new Error("MCP redirects are not allowed");
  }
  if (!response.ok) {
    throw new Error(`MCP server returned ${response.status}`);
  }

  return {
    json: await readBody(response),
    sessionId: response.headers.get("mcp-session-id"),
  };
}

function rpcResult(json: unknown): unknown {
  const row = asRecord(json) as RpcResponse | null;
  if (!row) throw new Error("Invalid MCP response");
  if (row.error) throw new Error(row.error.message || "MCP error");
  return row.result;
}

export async function handshakeMcpServer(input: {
  url: string;
  authEnc: string | null;
}): Promise<McpCatalog> {
  const url = await assertSafeMcpUrl(input.url);
  const auth = input.authEnc ? decryptSecret(input.authEnc) : null;

  const init = await postRpc({
    url,
    auth,
    sessionId: null,
    body: {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "deckva", version: "1.0.0" },
      },
    },
  });
  rpcResult(init.json);

  await postRpc({
    url,
    auth,
    sessionId: init.sessionId,
    body: { jsonrpc: "2.0", method: "notifications/initialized" },
  }).catch(() => undefined);

  const toolsRes = await postRpc({
    url,
    auth,
    sessionId: init.sessionId,
    body: { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} },
  });
  const resourcesRes = await postRpc({
    url,
    auth,
    sessionId: init.sessionId,
    body: { jsonrpc: "2.0", id: 3, method: "resources/list", params: {} },
  }).catch(() => ({ json: { result: { resources: [] } }, sessionId: init.sessionId }));
  const promptsRes = await postRpc({
    url,
    auth,
    sessionId: init.sessionId,
    body: { jsonrpc: "2.0", id: 4, method: "prompts/list", params: {} },
  }).catch(() => ({ json: { result: { prompts: [] } }, sessionId: init.sessionId }));

  const tools = asRecord(rpcResult(toolsRes.json))?.tools;
  const resources = asRecord(rpcResult(resourcesRes.json))?.resources;
  const prompts = asRecord(rpcResult(promptsRes.json))?.prompts;

  return {
    tools: Array.isArray(tools) ? (tools as McpCatalog["tools"]) : [],
    resources: Array.isArray(resources)
      ? (resources as McpCatalog["resources"])
      : [],
    prompts: Array.isArray(prompts) ? (prompts as McpCatalog["prompts"]) : [],
  };
}

export async function callRemoteMcpTool(input: {
  url: string;
  authEnc: string | null;
  name: string;
  args: Record<string, unknown>;
}): Promise<unknown> {
  const url = await assertSafeMcpUrl(input.url);
  const auth = input.authEnc ? decryptSecret(input.authEnc) : null;
  const init = await postRpc({
    url,
    auth,
    sessionId: null,
    body: {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "deckva", version: "1.0.0" },
      },
    },
  });
  rpcResult(init.json);
  await postRpc({
    url,
    auth,
    sessionId: init.sessionId,
    body: { jsonrpc: "2.0", method: "notifications/initialized" },
  }).catch(() => undefined);

  const called = await postRpc({
    url,
    auth,
    sessionId: init.sessionId,
    body: {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: input.name, arguments: input.args },
    },
  });
  return rpcResult(called.json);
}

export function mcpResultText(result: unknown): string {
  const row = asRecord(result);
  const content = row?.content;
  if (!Array.isArray(content)) return JSON.stringify(result ?? null);
  return content
    .map((item) => {
      const part = asRecord(item);
      if (part?.type === "text" && typeof part.text === "string") return part.text;
      return "";
    })
    .filter(Boolean)
    .join("\n")
    .slice(0, 4000);
}
