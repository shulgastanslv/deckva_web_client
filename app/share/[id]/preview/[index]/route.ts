import { parseDataUrl } from "@/lib/infinity/canvas-preview";
import { getSharedPreview } from "@/server/shared-work";

// GET /share/:id/preview/:index — a zero-based visible slide, or 404.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; index: string }> },
) {
  const { id, index } = await params;
  const src = /^(0|[1-9]\d*)$/.test(index) ? await getSharedPreview(id, Number(index)) : null;
  const image = src && /^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(src)
    ? parseDataUrl(src)
    : null;
  if (!image?.bytes.length) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(image.bytes), {
    headers: {
      "Content-Type": image.mimeType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
