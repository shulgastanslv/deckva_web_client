"use client";

import { useQuery } from "@tanstack/react-query";

import { getCanvasPreview } from "@/actions/canvas";
import { canvasPreviewQueryKey } from "@/lib/keys";
import { cn } from "@/lib/utils";

import { PREVIEW_SLOTS } from "@/components/studio/sidebar/studio-recent-canvases-chrome";

export function RecentCanvasPreview({ canvasId }: { canvasId: string }) {
  const previewQuery = useQuery({
    queryKey: canvasPreviewQueryKey(canvasId),
    queryFn: async () => {
      const result = await getCanvasPreview({ id: canvasId });
      if (!result.success) throw new Error("Get canvas preview failed");
      return result.previewUrls;
    },
    staleTime: 60_000,
  });

  const urls = previewQuery.data ?? [];
  const slots = Array.from({ length: PREVIEW_SLOTS }, (_, i) => urls[i] ?? null);

  return (
    <div className="grid w-[148px] grid-cols-2 gap-1">
      {slots.map((url, i) => (
        <div
          key={`${canvasId}-slot-${i}`}
          className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-muted/50"
        >
          {url ? (
            // Dynamic data/CDN urls from canvas JSON (same as layers panel).
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="size-full object-cover" />
          ) : (
            <div
              className={cn(
                "size-full bg-muted/60",
                previewQuery.isLoading && "animate-pulse",
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}
