"use client";

import { useEffect, useRef, useState } from "react";

import { PublicWorkImage } from "@/components/studio/public-work-image";
import { cn } from "@/lib/utils";

export function PublicWorkMedia({
  src,
  mediaSrc,
  alt = "",
  className,
  imgClassName,
  objectFit = "cover",
  playback = "still",
  onRatio,
}: {
  src: string;
  mediaSrc?: string | null;
  alt?: string;
  className?: string;
  imgClassName?: string;
  objectFit?: "cover" | "contain";
  playback?: "still" | "tile" | "viewer";
  onRatio?: (width: number, height: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const playable = Boolean(mediaSrc) && playback !== "still";

  useEffect(() => {
    setReady(false);
    setFailed(false);
  }, [mediaSrc, src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !playable) return;
    video.muted = true;
    void video.play().catch(() => undefined);
  }, [mediaSrc, playable, playback]);

  if (!playable || failed) {
    return (
      <PublicWorkImage
        src={src}
        alt={alt}
        className={className}
        imgClassName={imgClassName}
        objectFit={objectFit}
        onRatio={onRatio}
      />
    );
  }

  return (
    <div className={cn("relative overflow-hidden bg-muted/50", className)}>
      {!ready ? (
        <div className="absolute inset-0 bg-muted/60" aria-hidden />
      ) : null}
      <video
        ref={videoRef}
        src={mediaSrc ?? undefined}
        poster={src}
        playsInline
        loop
        muted
        autoPlay
        controls={playback === "viewer"}
        preload="metadata"
        aria-label={alt}
        className={cn(
          "relative size-full",
          objectFit === "contain" ? "object-contain" : "object-cover",
          ready ? "opacity-100" : "opacity-0",
          imgClassName,
        )}
        onLoadedMetadata={(event) => {
          const video = event.currentTarget;
          setReady(true);
          if (video.videoWidth > 0 && video.videoHeight > 0) {
            onRatio?.(video.videoWidth, video.videoHeight);
          }
        }}
        onError={() => {
          setFailed(true);
          setReady(false);
        }}
      />
    </div>
  );
}
