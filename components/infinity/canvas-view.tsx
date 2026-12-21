"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

import { useInfinityCanvas } from "@/context/infinity-canvas";
import { INFINITY_MANAGER_API } from "@/lib/infinity/manager";
import {
  canvasBackgroundForTheme,
  isThemeCanvasBackground,
} from "@/lib/infinity/canvas-background";
import { CanvasBusySkeletons } from "@/components/infinity/canvas-busy-skeletons";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

export function InfinityCanvasView({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { attach, detach, manager } = useInfinityCanvas();
  const canvasBackground = useInfinityStore((s) => s.canvasBackground);
  const { resolvedTheme } = useTheme();
  const themeWash = isThemeCanvasBackground(canvasBackground);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    attach(canvas);
    return () => detach();
  }, [attach, detach]);

  // Fast Refresh can keep an older manager instance after the class API changes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !manager) return;
    if (
      manager.api === INFINITY_MANAGER_API &&
      typeof manager.onFrameBgOffer === "function" &&
      typeof manager.beginFrameInteriorMarquee === "function"
    ) {
      return;
    }
    attach(canvas);
  }, [attach, manager]);

  // Follow app theme for the default wash; keep a user-picked preset as-is.
  useEffect(() => {
    if (!resolvedTheme) return;
    const current = useInfinityStore.getState().canvasBackground;
    if (!isThemeCanvasBackground(current)) return;
    const next = canvasBackgroundForTheme(resolvedTheme);
    if (current !== next) {
      useInfinityStore.getState().setCanvasBackground(next);
    }
  }, [resolvedTheme]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !manager) return;

    let raf = 0;
    const resize = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = 0;
        const rect = host.getBoundingClientRect();
        manager.resize(rect.width, rect.height);
      });
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [manager]);

  return (
    <div
      ref={hostRef}
      className={cn(
        "relative h-full w-full touch-none overflow-hidden",
        themeWash && "bg-[var(--wash-3)]",
        className,
      )}
      style={themeWash ? undefined : { backgroundColor: canvasBackground }}
    >
      {/* Size comes from Fabric setDimensions — CSS stretch causes a flash. */}
      <canvas ref={canvasRef} className="absolute left-0 top-0 block" />
      <CanvasBusySkeletons />
    </div>
  );
}
