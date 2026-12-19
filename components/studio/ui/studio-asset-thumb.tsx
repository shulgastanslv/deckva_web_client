"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

export function fileTypeBadge(mimeType: string, name: string) {
  const mime = mimeType.toLowerCase();
  if (mime.includes("svg") || name.toLowerCase().endsWith(".svg")) return "SVG";
  if (mime.includes("png")) return "PNG";
  if (mime.includes("webp")) return "WEBP";
  if (mime.includes("gif")) return "GIF";
  if (mime.includes("jpeg") || mime.includes("jpg")) return "JPG";
  if (mime.startsWith("image/")) return "IMG";
  return "FILE";
}

export function StudioAssetThumb({
  src,
  alt,
  mimeType,
  name,
  className,
  imgClassName,
}: {
  src: string;
  alt: string;
  mimeType: string;
  name: string;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const badge = fileTypeBadge(mimeType, name);

  return (
    <div className={cn("relative overflow-hidden bg-muted/30", className)}>
      {failed ? (
        <div
          role="img"
          aria-label={alt}
          className="flex size-full min-h-24 items-center justify-center px-2 text-center text-[12px] text-muted-foreground"
        >
          {alt}
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className={cn("block w-full object-cover", imgClassName)}
          onError={() => setFailed(true)}
        />
      )}
      <span className="absolute bottom-2 left-2 rounded-md bg-background/90 px-1.5 py-0.5 text-[10px] font-normal tracking-wide text-muted-foreground">
        {badge}
      </span>
    </div>
  );
}
