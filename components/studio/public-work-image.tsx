"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

export function PublicWorkImage({
  src,
  alt = "",
  className,
  imgClassName,
  objectFit = "cover",
  onRatio,
}: {
  src: string;
  alt?: string;
  className?: string;
  imgClassName?: string;
  objectFit?: "cover" | "contain";
  onRatio?: (width: number, height: number) => void;
}) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setReady(false);
    setFailed(false);
  }, [src]);

  return (
    <div className={cn("relative overflow-hidden bg-muted/50", className)}>
      {!ready || failed ? (
        <div className="absolute inset-0 bg-muted/60" aria-hidden />
      ) : null}
      {!failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className={cn(
            "relative size-full",
            objectFit === "contain" ? "object-contain" : "object-cover",
            ready ? "opacity-100" : "opacity-0",
            imgClassName,
          )}
          onLoad={(event) => {
            const img = event.currentTarget;
            setReady(true);
            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
              onRatio?.(img.naturalWidth, img.naturalHeight);
            }
          }}
          onError={() => {
            setFailed(true);
            setReady(false);
          }}
        />
      ) : null}
    </div>
  );
}
