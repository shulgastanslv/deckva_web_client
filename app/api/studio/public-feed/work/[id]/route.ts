import { NextResponse } from "next/server";

import { getUserId } from "@/lib/auth/session";
import { parseDataUrl } from "@/lib/infinity/canvas-preview";
import { prisma } from "@/lib/prisma";
import { parsePublicWorkItems } from "@/lib/studio/public-feed";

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
      select: { coverDataUrl: true, items: true },
    });
    if (!work) {
      return new NextResponse(null, { status: 404 });
    }

    const url = new URL(request.url);
    const indexRaw = url.searchParams.get("i");
    const index = indexRaw == null ? null : Number(indexRaw);
    const items = parsePublicWorkItems(work.items);
    const dataUrl =
      index != null && Number.isInteger(index) && index >= 0
        ? (items[index]?.previewDataUrl ?? work.coverDataUrl)
        : work.coverDataUrl;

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
