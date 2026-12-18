import { NextResponse } from "next/server";

import { getUserId } from "@/lib/auth/session";
import { parseDataUrl } from "@/lib/infinity/canvas-preview";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ kind: string; id: string }> },
) {
  const userId = await getUserId();
  if (!userId) {
    return new NextResponse(null, { status: 401 });
  }

  const { kind, id: rawId } = await context.params;
  const id = rawId?.trim();
  if (!id || (kind !== "asset" && kind !== "item")) {
    return new NextResponse(null, { status: 400 });
  }

  const dataUrl =
    kind === "asset"
      ? (
          await prisma.mediaAsset.findFirst({
            where: { id, isPublic: true },
            select: { dataUrl: true },
          })
        )?.dataUrl
      : (
          await prisma.publicCanvasItem.findFirst({
            where: { id, canvas: { trashedAt: null } },
            select: { previewDataUrl: true },
          })
        )?.previewDataUrl;

  if (!dataUrl) {
    return new NextResponse(null, { status: 404 });
  }

  const parsed = parseDataUrl(dataUrl);
  if (!parsed) {
    return new NextResponse(null, { status: 404 });
  }

  return new NextResponse(new Uint8Array(parsed.bytes), {
    headers: {
      "Content-Type": parsed.mimeType,
      "Cache-Control": "private, max-age=120",
    },
  });
}
