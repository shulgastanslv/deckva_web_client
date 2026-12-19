"use client";

import type { CSSProperties, ReactNode } from "react";

import { HEADER_SAFE, TOOLBAR_GAP, TOOLBAR_H } from "./chrome";
import { useSelectionAnchor } from "./use-selection-anchor";

export function FloatingAboveSelection({
  children,
  gap = TOOLBAR_GAP,
}: {
  children: ReactNode;
  gap?: number;
}) {
  const anchor = useSelectionAnchor(true);
  if (!anchor) return null;

  const placeAbove = anchor.top - gap - TOOLBAR_H >= HEADER_SAFE;
  const edge = 12;
  const vw =
    typeof window !== "undefined" ? window.innerWidth : anchor.x * 2;
  const left = Math.min(Math.max(anchor.x, edge), Math.max(edge, vw - edge));
  const style: CSSProperties = placeAbove
    ? {
        left,
        top: anchor.top - gap,
        transform: "translate(-50%, -100%)",
      }
    : {
        left,
        top: anchor.bottom + gap,
        transform: "translate(-50%, 0)",
      };

  return (
    <div
      className="pointer-events-none absolute z-20 max-w-[calc(100vw-1rem)]"
      style={style}
    >
      {children}
    </div>
  );
}
