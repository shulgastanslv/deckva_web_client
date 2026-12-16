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
      className={cn("relative h-full w-full overflow-hidden", className)}
      style={{ backgroundColor: canvasBackground }}
    >
      {/* Size comes from Fabric setDimensions — CSS stretch causes a flash. */}
      <canvas ref={canvasRef} className="absolute left-0 top-0 block" />
    </div>
  );
}
