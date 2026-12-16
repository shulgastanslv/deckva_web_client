"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { getCanvasPreview } from "@/actions/canvas";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  useInvalidateCanvasesOnEvent,
  useUserCanvases,
} from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

const RECENT_LIMIT = 8;
const PREVIEW_SLOTS = 4;

function RecentCanvasPreview({ canvasId }: { canvasId: string }) {
  const previewQuery = useQuery({
    queryKey: ["studio", "canvas-preview", canvasId],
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

function RecentCanvasRow({
  id,
  title,
  active,
}: {
  id: string;
  title: string;
  active: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <HoverCard open={open} onOpenChange={setOpen} openDelay={280} closeDelay={80}>
      <HoverCardTrigger asChild>
        <Link
          href={`/studio/editor?canvas=${encodeURIComponent(id)}`}
          className={cn(
            "flex h-9 items-center rounded-md px-2.5 text-[13px] font-normal transition-colors",
            active
              ? "bg-muted/60 text-foreground"
              : "text-muted-foreground hover:bg-background/70 hover:text-foreground dark:hover:bg-muted/50",
          )}
        >
          <span className="min-w-0 truncate">{title}</span>
        </Link>
      </HoverCardTrigger>
      <HoverCardContent
        side="right"
        align="start"
        sideOffset={10}
        className="w-auto rounded-xl border-0 bg-popover p-1.5 shadow-sm ring-0 dark:border-0"
      >
        {open ? <RecentCanvasPreview canvasId={id} /> : null}
      </HoverCardContent>
    </HoverCard>
  );
}

export function StudioRecentCanvases({ query = "" }: { query?: string }) {
  const t = useTranslations("studio");
  const tc = useTranslations("common");
  const { status } = useSession();
  const searchParams = useSearchParams();
  const activeId =
    searchParams.get("canvas") ?? searchParams.get("project") ?? "";
  const signedIn = status === "authenticated";
  const canvasesQuery = useUserCanvases(signedIn, RECENT_LIMIT);
  useInvalidateCanvasesOnEvent();

  const q = query.trim().toLowerCase();
  const canvases = (canvasesQuery.data ?? []).filter((canvas) => {
    if (!q) return true;
    const title = canvas.title.trim() || tc("untitledCarousel");
    return title.toLowerCase().includes(q);
  });

  return (
    <div className="mt-3 px-2.5 pt-1">
      <div className="mb-2 px-2.5">
        <p className="text-[12px] font-medium text-muted-foreground">
          {t("recentCanvases")}
        </p>
      </div>

      {!signedIn ? (
        <p className="px-2.5 text-[12px] leading-relaxed text-muted-foreground">
          {t("recentCanvasesSignIn")}
        </p>
      ) : canvasesQuery.data?.length === 0 ? (
        <p className="px-2.5 py-1 text-[12px] leading-relaxed text-muted-foreground">
          {canvasesQuery.isLoading ? tc("loading") : t("recentCanvasesEmpty")}
        </p>
      ) : canvases.length === 0 ? (
        <p className="px-2.5 py-1 text-[12px] leading-relaxed text-muted-foreground">
          {t("recentCanvasesNoMatch")}
        </p>
      ) : (
        <div className="flex flex-col gap-0.5">
          {canvases.map((canvas) => {
            const title = canvas.title.trim() || tc("untitledCarousel");
            return (
              <RecentCanvasRow
                key={canvas.id}
                id={canvas.id}
                title={title}
                active={activeId === canvas.id}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
