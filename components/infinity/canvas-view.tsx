"use client";

import { useEffect, useRef } from "react";

import { useInfinityCanvas } from "@/context/infinity-canvas";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

export function InfinityCanvasView({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { attach, detach, manager } = useInfinityCanvas();
  const canvasBackground = useInfinityStore((s) => s.canvasBackground);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    attach(canvas);
    return () => detach();
  }, [attach, detach]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !manager) return;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      manager.resize(rect.width, rect.height);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    return () => observer.disconnect();
  }, [manager]);

  return (
    <div
      ref={hostRef}
      className={cn("relative h-full w-full overflow-hidden", className)}
      style={{ backgroundColor: canvasBackground }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
    </div>
  );
}
