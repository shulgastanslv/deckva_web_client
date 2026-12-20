import { NextResponse } from "next/server";

import { getUserId } from "@/lib/auth/session";
import { parseDataUrl } from "@/lib/infinity/canvas-preview";
import { prisma } from "@/lib/prisma";
import {
  parsePublicWorkItems,
  visiblePublicWorkItems,
} from "@/lib/studio/public-feed";

function bytesResponse(
  bytes: Uint8Array,
  mimeType: string,
  request: Request,
): NextResponse {
  const headers = {
    "Content-Type": mimeType,
    "Cache-Control": "private, max-age=120",
    "Accept-Ranges": "bytes",
    "Content-Length": String(bytes.byteLength),
  };
  const range = request.headers.get("range");
  if (!range) {
    return new NextResponse(Buffer.from(bytes), { headers });
  }
  const match = /^bytes=(\d+)-(\d*)$/i.exec(range.trim());
  if (!match) {
    return new NextResponse(Buffer.from(bytes), { headers });
  }
  const start = Number(match[1]);
  const end = match[2] ? Number(match[2]) : bytes.byteLength - 1;
  if (!Number.isInteger(start) || start < 0 || start >= bytes.byteLength) {
    return new NextResponse(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${bytes.byteLength}` },
    });
  }
  const safeEnd = Math.min(
    Number.isInteger(end) ? end : bytes.byteLength - 1,
    bytes.byteLength - 1,
  );
  const slice = bytes.subarray(start, safeEnd + 1);
  return new NextResponse(Buffer.from(slice), {
    status: 206,
    headers: {
      ...headers,
      "Content-Length": String(slice.byteLength),
      "Content-Range": `bytes ${start}-${safeEnd}/${bytes.byteLength}`,
    },
  });
}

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
    const slide =
      index != null && Number.isInteger(index) && index >= 0
        ? (slides[index] ?? null)
        : (slides[0] ?? null);
    const wantClip = url.searchParams.get("clip") === "1";
    const dataUrl = wantClip
      ? (slide?.mediaDataUrl ?? null)
      : (slide?.previewDataUrl ?? work.coverDataUrl);

    const parsed = dataUrl ? parseDataUrl(dataUrl) : null;
    if (!parsed) {
      return new NextResponse(null, { status: 404 });
    }
    if (wantClip && !parsed.mimeType.startsWith("video/")) {
      return new NextResponse(null, { status: 404 });
    }

    return bytesResponse(
      new Uint8Array(parsed.bytes),
      parsed.mimeType,
      request,
    );
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
