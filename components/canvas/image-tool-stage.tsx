"use client";

import { FilmDevelop } from "@/components/film-develop";
import type { ImageDevelop } from "@/components/canvas/use-image-tools";

export function ImageToolStage({
  develop,
  label,
  onRetry,
}: {
  develop: ImageDevelop;
  label?: string;
  onRetry?: () => void;
}) {
  return (
    <FilmDevelop
      src={develop.src}
      preview={develop.preview}
      status={develop.status}
      alt=""
      labels={{
        generating: label ?? develop.label,
        failed: develop.error,
      }}
      onRetry={develop.status === "error" ? onRetry : undefined}
      className="aspect-[4/3] w-full rounded-md"
    />
  );
}
