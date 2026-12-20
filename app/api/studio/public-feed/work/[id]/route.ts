import { NextResponse } from "next/server";

import { getUserId } from "@/lib/auth/session";
import { parseDataUrl } from "@/lib/infinity/canvas-preview";
import { prisma } from "@/lib/prisma";
import {
  parsePublicWorkItems,
  visiblePublicWorkItems,
} from "@/lib/studio/public-feed";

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
  if (!id) {
    return new NextResponse(null, { status: 400 });
  }

  try {
    const work = await prisma.publicWork.findFirst({
      where: {
        id,
        OR: [{ canvasId: null }, { canvas: { trashedAt: null } }],
      },
      select: {
        coverDataUrl: true,
        items: true,
        userId: true,
        moderationStatus: true,
        removedAt: true,
      },
    });
    if (!work) {
      return new NextResponse(null, { status: 404 });
    }
    if (
      work.userId !== userId &&
      (work.moderationStatus !== "APPROVED" || work.removedAt)
    ) {
      return new NextResponse(null, { status: 404 });
    }

    const url = new URL(request.url);
    const indexRaw = url.searchParams.get("i");
    const index = indexRaw == null ? null : Number(indexRaw);
    const items = parsePublicWorkItems(work.items);
    const owned = work.userId === userId;
    const shown =
      owned && url.searchParams.get("all") === "1"
        ? items
        : visiblePublicWorkItems(items);
    const slides = shown.length > 0 ? shown : items.slice(0, 1);
    const dataUrl =
      index != null && Number.isInteger(index) && index >= 0
        ? (slides[index]?.previewDataUrl ?? work.coverDataUrl)
        : (slides[0]?.previewDataUrl ?? work.coverDataUrl);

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
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
