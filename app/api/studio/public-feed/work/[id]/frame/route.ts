import { NextResponse } from "next/server";

import { getUserId } from "@/lib/auth/session";
import { parseDataUrl } from "@/lib/infinity/canvas-preview";
import { prisma } from "@/lib/prisma";
import { parsePublicWorkItems } from "@/lib/studio/public-feed";
import {
  listCanvasFramePreviews,
  rasterPreviewFromFrame,
} from "@/lib/studio/public-work-frames";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const userId = await getUserId();
  if (!userId) {
    return new NextResponse(null, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = rawId?.trim();
  const objectId = new URL(request.url).searchParams.get("objectId")?.trim();
  if (!id || !objectId) {
    return new NextResponse(null, { status: 400 });
  }

  try {
    const work = await prisma.publicWork.findFirst({
      where: { id, userId, layout: "carousel" },
      select: { title: true, items: true, canvasId: true },
    });
    if (!work?.canvasId) {
      return new NextResponse(null, { status: 404 });
    }
    const published = parsePublicWorkItems(work.items).some(
      (item) => item.objectId === objectId,
    );
    if (published) {
      return new NextResponse(null, { status: 404 });
    }
    const canvas = await prisma.canvas.findFirst({
      where: { id: work.canvasId, userId, trashedAt: null },
      select: { canvasJSON: true },
    });
    if (!canvas) {
      return new NextResponse(null, { status: 404 });
    }
    const frame = listCanvasFramePreviews(canvas.canvasJSON, work.title).find(
      (row) => row.objectId === objectId,
    );
    const dataUrl = frame ? await rasterPreviewFromFrame(frame.preview) : null;
    const parsed = dataUrl ? parseDataUrl(dataUrl) : null;
    if (!parsed) {
      return new NextResponse(null, { status: 404 });
    }
    return new NextResponse(new Uint8Array(parsed.bytes), {
      headers: {
        "Content-Type": parsed.mimeType,
        "Cache-Control": "private, max-age=60",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
