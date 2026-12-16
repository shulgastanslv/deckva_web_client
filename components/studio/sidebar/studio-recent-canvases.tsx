"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import {
  useInvalidateCanvasesOnEvent,
  useUserCanvases,
} from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

const RECENT_LIMIT = 8;

export function StudioRecentCanvases() {
  const t = useTranslations("studio");
  const tc = useTranslations("common");
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const canvasesQuery = useUserCanvases(signedIn, RECENT_LIMIT);
  useInvalidateCanvasesOnEvent();

  const canvases = canvasesQuery.data ?? [];

  return (
    <div className="px-2.5">
      <div className="mb-1.5 px-1.5">
        <p className="text-[12px] font-medium text-muted-foreground">
          {t("recentCanvases")}
        </p>
      </div>

      {!signedIn ? (
        <p className="px-1.5 text-[12px] leading-relaxed text-muted-foreground">
          {t("recentCanvasesSignIn")}
        </p>
      ) : canvases.length === 0 ? (
        <p className="px-1.5 py-1 text-[12px] leading-relaxed text-muted-foreground">
          {canvasesQuery.isLoading ? tc("loading") : t("recentCanvasesEmpty")}
        </p>
      ) : (
        <div className="flex flex-col gap-0.5">
          {canvases.map((canvas) => (
            <Link
              key={canvas.id}
              href={`/studio/editor?canvas=${encodeURIComponent(canvas.id)}`}
              className={cn(
                "flex h-9 items-center rounded-md px-2.5 text-[13px] font-normal transition-colors",
                "text-muted-foreground hover:bg-background/70 hover:text-foreground dark:hover:bg-muted/50",
              )}
            >
              <span className="min-w-0 truncate">
                {canvas.title.trim() || tc("untitledCarousel")}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
