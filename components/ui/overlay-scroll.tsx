"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

const INSET = 6;
const MIN_THUMB = 36;

type ThumbMetrics = {
  visible: boolean;
  top: number;
  height: number;
};

/** Overlay pill scrollbar — thin capsule over content, no track. */
export function OverlayScroll({
  className,
  viewportClassName,
  onViewport,
  children,
}: {
  className?: string;
  viewportClassName?: string;
  onViewport?: (node: HTMLDivElement | null) => void;
  children: ReactNode;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const setViewportNode = useCallback(
    (node: HTMLDivElement | null) => {
      viewportRef.current = node;
      onViewport?.(node);
    },
    [onViewport],
  );
  const contentRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startY: number; startScroll: number } | null>(null);
  const [metrics, setMetrics] = useState<ThumbMetrics>({
    visible: false,
    top: INSET,
    height: MIN_THUMB,
  });
  const [active, setActive] = useState(false);

  const sync = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const overflow = scrollHeight - clientHeight;
    if (overflow <= 1) {
      setMetrics((prev) =>
        prev.visible ? { visible: false, top: INSET, height: MIN_THUMB } : prev,
      );
      return;
    }
    const track = Math.max(0, clientHeight - INSET * 2);
    const height = Math.min(
      track,
      Math.max(MIN_THUMB, (clientHeight / scrollHeight) * track),
    );
    const maxTop = Math.max(0, track - height);
    const top = INSET + (scrollTop / overflow) * maxTop;
    setMetrics({ visible: true, top, height });
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport) return;
    sync();
    viewport.addEventListener("scroll", sync, { passive: true });
    const observer = new ResizeObserver(sync);
    observer.observe(viewport);
    if (content) observer.observe(content);
    return () => {
      viewport.removeEventListener("scroll", sync);
      observer.disconnect();
    };
  }, [sync]);

  const onThumbPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = viewportRef.current;
    if (!el) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { startY: event.clientY, startScroll: el.scrollTop };
    setActive(true);
  };

  const onThumbPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = viewportRef.current;
    const drag = dragRef.current;
    if (!el || !drag) return;
    const overflow = el.scrollHeight - el.clientHeight;
    const travel = Math.max(1, el.clientHeight - INSET * 2 - metrics.height);
    el.scrollTop = drag.startScroll + ((event.clientY - drag.startY) / travel) * overflow;
  };

  const endDrag = () => {
    dragRef.current = null;
    setActive(false);
  };

  return (
    <div
      className={cn("relative h-full min-h-0", className)}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => {
        if (!dragRef.current) setActive(false);
      }}
    >
      <div
        ref={setViewportNode}
        className={cn(
          "scrollbar-none h-full min-h-0 overflow-y-auto overscroll-contain",
          viewportClassName,
        )}
      >
        <div ref={contentRef} className="min-h-full">
          {children}
        </div>
      </div>
      {metrics.visible ? (
        <div
          aria-hidden
          className={cn(
            "absolute right-1.5 z-20 w-[5px] cursor-pointer rounded-full",
            "bg-foreground/30 transition-[background-color,opacity] hover:bg-foreground/50",
            active ? "opacity-100" : "opacity-90",
          )}
          style={{ top: metrics.top, height: metrics.height }}
          onPointerDown={onThumbPointerDown}
          onPointerMove={onThumbPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        />
      ) : null}
    </div>
  );
}
