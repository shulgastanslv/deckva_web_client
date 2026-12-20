"use client";

import mitt from "mitt";
import { useEffect, useRef } from "react";

export type Events = {
  publicFeed: void;
  replacePhoto: { photoId: string };
  canvasesChanged: { reason: "resize" | "draw" };
  generationCompleted: void;
};

export const bus = mitt<Events>();

export function emitPublicFeed() {
  if (typeof window === "undefined") return;
  bus.emit("publicFeed");
}

export function emitReplacePhoto(photoId: string) {
  if (typeof window === "undefined") return;
  bus.emit("replacePhoto", { photoId });
}

export function emitCanvasesChanged(
  reason: Events["canvasesChanged"]["reason"] = "draw",
) {
  if (typeof window === "undefined") return;
  bus.emit("canvasesChanged", { reason });
}

export function emitGenerationCompleted() {
  if (typeof window === "undefined") return;
  bus.emit("generationCompleted");
}

export function useBusEvent<K extends keyof Events>(
  type: K,
  handler: (event: Events[K]) => void,
) {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    const listener = (event: Events[K]) => {
      handlerRef.current(event);
    };
    bus.on(type, listener);
    return () => {
      bus.off(type, listener);
    };
  }, [type]);
}
