import { handleMcpPayload } from "@/lib/mcp/server";
import { resolveMcpBearer } from "@/lib/mcp/tokens";

export const maxDuration = 420;
export const runtime = "nodejs";

function unauthorized() {
  return Response.json(
    { error: "MCP token required" },
    {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Bearer realm="deckva-mcp"',
      },
    },
  );
}

function wantsSse(request: Request) {
  const accept = request.headers.get("accept") ?? "";
  return accept.includes("text/event-stream") && !accept.includes("application/json");
}

function encode(payload: unknown, sse: boolean) {
  if (payload == null) return new Response(null, { status: 202 });
  if (!sse) {
    return Response.json(payload, {
      headers: { "MCP-Protocol-Version": "2025-03-26" },
    });
  }
  const body = `event: message\ndata: ${JSON.stringify(payload)}\n\n`;
  return new Response(body, {
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      "MCP-Protocol-Version": "2025-03-26",
    },
  });
}

export async function POST(request: Request) {
  const auth = await resolveMcpBearer(request.headers.get("authorization"));
  if (!auth) return unauthorized();

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } },
      { status: 400 },
    );
  }

  const result = await handleMcpPayload(auth.userId, payload);
  return encode(result, wantsSse(request));
}

export async function GET(request: Request) {
  const auth = await resolveMcpBearer(request.headers.get("authorization"));
  if (!auth) return unauthorized();
  return new Response(null, { status: 405 });
}

export async function DELETE(request: Request) {
  const auth = await resolveMcpBearer(request.headers.get("authorization"));
  if (!auth) return unauthorized();
  return new Response(null, { status: 405 });
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: "POST, GET, DELETE, OPTIONS",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers":
        "authorization, content-type, accept, mcp-session-id, mcp-protocol-version",
      "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
    },
  });
}
