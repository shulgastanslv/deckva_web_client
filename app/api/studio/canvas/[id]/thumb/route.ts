import { NextResponse } from "next/server";

import { getUserId } from "@/lib/auth/session";
import {
  extractCanvasThumbnailUrl,
  parseDataUrl,
} from "@/lib/infinity/canvas-preview";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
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

  const canvas = await prisma.canvas.findFirst({
    where: {
      id,
      OR: [
        { userId },
        { isPublic: true, trashedAt: null },
      ],
    },
    select: { canvasJSON: true },
  });
  if (!canvas) {
    return new NextResponse(null, { status: 404 });
  }

  const thumb = extractCanvasThumbnailUrl(canvas.canvasJSON);
  if (!thumb) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="216" height="270"><rect width="100%" height="100%" fill="#d4d4d8"/></svg>`;
    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "private, max-age=60",
      },
    });
  }

  if (/^https?:\/\//i.test(thumb) || thumb.startsWith("/")) {
    return NextResponse.redirect(thumb, {
      status: 302,
      headers: {
        "Cache-Control": "private, max-age=120",
      },
    });
  }

  if (thumb.startsWith("data:")) {
    const parsed = parseDataUrl(thumb);
    if (!parsed) {
      return new NextResponse(null, { status: 404 });
    }
    return new NextResponse(new Uint8Array(parsed.bytes), {
      headers: {
        "Content-Type": parsed.mimeType,
        "Cache-Control": "private, max-age=300",
      },
    });
  }

  return new NextResponse(null, { status: 404 });
}
