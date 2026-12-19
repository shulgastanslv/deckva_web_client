import { NextResponse } from "next/server";

import { getUserId } from "@/lib/auth/session";
import { parseDataUrl } from "@/lib/infinity/canvas-preview";
import { prisma } from "@/lib/prisma";

/** Legacy preview URLs still resolve published works by id. */
export async function GET(
  _request: Request,
  context: { params: Promise<{ kind: string; id: string }> },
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
        OR: [{ id }, { assetId: id }],
        AND: [{ OR: [{ canvasId: null }, { canvas: { trashedAt: null } }] }],
      },
      select: { coverDataUrl: true },
    });
    const dataUrl = work?.coverDataUrl;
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
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
