import {
  asRecord,
  asString,
  isJsonRpcRequest,
  rpcError,
  rpcResult,
  type JsonRpcRequest,
} from "@/lib/mcp/jsonrpc";
import {
  DECKVA_MCP_PROMPTS,
  DECKVA_MCP_TOOLS,
  callDeckvaMcpTool,
  getDeckvaMcpPrompt,
  listDeckvaMcpResources,
  readDeckvaMcpResource,
} from "@/lib/mcp/server-tools";

const PROTOCOL = "2025-03-26";

async function handleOne(userId: string, message: JsonRpcRequest) {
  const { id, method } = message;
  const params = asRecord(message.params) ?? {};

  if (method === "notifications/initialized" || method.startsWith("notifications/")) {
    return null;
  }

  if (method === "initialize") {
    return rpcResult(id, {
      protocolVersion: PROTOCOL,
      capabilities: {
        tools: { listChanged: false },
        resources: { listChanged: false },
        prompts: { listChanged: false },
      },
      serverInfo: { name: "deckva", version: "1.0.0" },
      instructions:
        "Deckva MCP is available to every signed-in account. Use tools to list, create, and generate carousels.",
    });
  }

  if (method === "ping") return rpcResult(id, {});

  if (method === "tools/list") {
    return rpcResult(id, { tools: DECKVA_MCP_TOOLS });
  }

  if (method === "tools/call") {
    const name = asString(params.name);
    const result = await callDeckvaMcpTool(userId, name, params.arguments);
    return rpcResult(id, result);
  }

  if (method === "resources/list") {
    const resources = await listDeckvaMcpResources(userId);
    return rpcResult(id, { resources });
  }

  if (method === "resources/read") {
    try {
      const result = await readDeckvaMcpResource(userId, asString(params.uri));
      return rpcResult(id, result);
    } catch (error) {
      return rpcError(
        id,
        -32002,
        error instanceof Error ? error.message : "Resource error",
      );
    }
  }

  if (method === "prompts/list") {
    return rpcResult(id, { prompts: DECKVA_MCP_PROMPTS });
  }

  if (method === "prompts/get") {
    try {
      return rpcResult(
        id,
        getDeckvaMcpPrompt(asString(params.name), params.arguments),
      );
    } catch (error) {
      return rpcError(
        id,
        -32602,
        error instanceof Error ? error.message : "Prompt error",
      );
    }
  }

  return rpcError(id, -32601, `Method not found: ${method}`);
}

export async function handleMcpPayload(userId: string, payload: unknown) {
  if (Array.isArray(payload)) {
    const out = [];
    for (const item of payload) {
      if (!isJsonRpcRequest(item)) {
        out.push(rpcError(null, -32600, "Invalid request"));
        continue;
      }
      const response = await handleOne(userId, item);
      if (response) out.push(response);
    }
    return out;
  }

  if (!isJsonRpcRequest(payload)) {
    return rpcError(null, -32600, "Invalid request");
  }
  return handleOne(userId, payload);
}
