"use client";

import {
  useCallback,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

type Rect = { left: number; top: number; width: number; height: number };

function intersects(a: Rect, b: DOMRect): boolean {
  return !(
    a.left + a.width < b.left ||
    b.left + b.width < a.left ||
    a.top + a.height < b.top ||
    b.top + b.height < a.top
  );
}

function normalizeRect(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): Rect {
  const left = Math.min(x0, x1);
  const top = Math.min(y0, y1);
  return {
    left,
    top,
    width: Math.abs(x1 - x0),
    height: Math.abs(y1 - y0),
  };
}

/**
 * Miro-like drag rectangle over project boards (home / browse / list / grid).
 * Only nodes with `data-project-id` are selectable — community tiles etc. stay out.
 */
export function StudioMarqueeSelect({
  children,
  className,
  onMarquee,
  onClear,
  disabled = false,
}: {
  children: ReactNode;
  className?: string;
  /** Called with ids under the rect. `additive` when Shift/Ctrl/Meta held. */
  onMarquee: (ids: string[], opts: { additive: boolean }) => void;
  /** Empty click on the board chrome (not a card) clears selection. */
  onClear?: () => void;
  disabled?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const originRef = useRef<{ x: number; y: number; additive: boolean } | null>(
    null,
  );
  const [rect, setRect] = useState<Rect | null>(null);
  const draggingRef = useRef(false);

  const finish = useCallback(
    (clientX: number, clientY: number) => {
      const origin = originRef.current;
      const root = rootRef.current;
      originRef.current = null;
      draggingRef.current = false;
      setRect(null);
      if (!origin || !root) return;

      const box = normalizeRect(origin.x, origin.y, clientX, clientY);
      const moved = box.width > 4 || box.height > 4;
      if (!moved) {
        onClear?.();
        return;
      }

      const seen = new Set<string>();
      const ids: string[] = [];
      for (const el of root.querySelectorAll<HTMLElement>("[data-project-id]")) {
        const id = el.dataset.projectId?.trim();
        if (!id || seen.has(id)) continue;
        if (!intersects(box, el.getBoundingClientRect())) continue;
        seen.add(id);
        ids.push(id);
      }
      onMarquee(ids, { additive: origin.additive });
    },
    [onClear, onMarquee],
  );

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (!target) return;
    // Start from empty chrome only — not projects, menus, inputs, or marked zones.
    if (
      target.closest(
        "[data-project-id], button, a, input, textarea, [role='menu'], [data-radix-collection-item], [data-no-marquee]",
      )
    ) {
      return;
    }
    event.preventDefault();
    originRef.current = {
      x: event.clientX,
      y: event.clientY,
      additive: event.shiftKey || event.metaKey || event.ctrlKey,
    };
    draggingRef.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const origin = originRef.current;
    if (!origin) return;
    const next = normalizeRect(origin.x, origin.y, event.clientX, event.clientY);
    if (!draggingRef.current && (next.width > 4 || next.height > 4)) {
      draggingRef.current = true;
    }
    if (draggingRef.current) setRect(next);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!originRef.current) return;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
    finish(event.clientX, event.clientY);
  };

  return (
    <div
      ref={rootRef}
      className={cn("relative select-none", className)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {children}
      {rect ? (
        <div
          aria-hidden
          className="pointer-events-none fixed z-50 rounded-md border border-primary/50 bg-primary/10"
          style={{
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          }}
        />
      ) : null}
    </div>
  );
}
