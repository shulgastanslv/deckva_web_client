import { jsonError } from "@/lib/admin/errors";
import { handleAdminApi } from "@/lib/admin/handlers";

export const maxDuration = 420;

async function dispatch(
  request: Request,
  context: { params: Promise<{ path?: string[] }> },
) {
  try {
    const { path } = await context.params;
    return await handleAdminApi(request, path ?? []);
  } catch (err) {
    return jsonError(err);
  }
}

export const GET = dispatch;
export const POST = dispatch;
export const PATCH = dispatch;
export const DELETE = dispatch;
