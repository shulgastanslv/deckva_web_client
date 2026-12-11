"use client";

import {
  Children,
  isValidElement,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "motion/react";

import { toAspectRatio } from "@/lib/ratio";
import { cardSpansWide } from "@/components/studio/browse/slide-stack-preview";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

function getColumnCount(width: number, dense: boolean) {
  if (dense) {
    if (width >= 1180) return 5;
    if (width >= 980) return 4;
    if (width >= 720) return 3;
    return 2;
  }
  if (width >= 1280) return 5;
  if (width >= 1024) return 3;
  if (width >= 768) return 2;
  if (width >= 640) return 3;
  return 2;
}

function useColumnCount(dense: boolean) {
  const [count, setCount] = useState(dense ? 4 : 2);
  useEffect(() => {
    const update = () => setCount(getColumnCount(window.innerWidth, dense));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [dense]);
  return count;
}

function ratioOf(child: ReactNode): number {
  if (!isValidElement(child)) return 4 / 5;
  const props = child.props as {
    ratio?: unknown;
    project?: { aspectRatio?: unknown };
  };
  if (props.ratio != null) return toAspectRatio(props.ratio);
  if (props.project) return toAspectRatio(props.project.aspectRatio);
  return 4 / 5;
}

/** Legacy off-by-one mapping for browse / community. */
function legacyGridCols(count: number) {
  switch (count) {
    case 6:
      return "grid-cols-5";
    case 5:
      return "grid-cols-4";
    case 4:
      return "grid-cols-3";
    case 3:
      return "grid-cols-2";
    default:
      return "grid-cols-2";
  }
}

/** Studio boards: 1 col phone, N cols desktop. */
function fixedGridCols(columns: number) {
  if (columns >= 7) return "grid-cols-1 md:grid-cols-7";
  if (columns >= 5) return "grid-cols-1 md:grid-cols-5";
  if (columns >= 4) return "grid-cols-1 md:grid-cols-4";
  if (columns >= 3) return "grid-cols-1 md:grid-cols-3";
  return "grid-cols-1 md:grid-cols-2";
}

export function StudioBoardGrid({
  children,
  /** Legacy denser community gallery (JS breakpoints). Prefer `columns`. */
  dense = false,
  /** Fixed desktop columns, 1 on mobile (home / browse / community). */
  columns,
  className,
}: {
  children: ReactNode;
  dense?: boolean;
  columns?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const autoCount = useColumnCount(dense);
  const columnCount = columns ?? autoCount;
  const items = Children.toArray(children);
  const fixed = columns != null;

  return (
    <div
      className={cn(
        "grid items-start gap-x-4 gap-y-6 md:gap-x-5 md:gap-y-8",
        dense && !fixed && "gap-x-4 gap-y-7",
        fixed ? fixedGridCols(columns) : legacyGridCols(columnCount),
        className,
      )}
    >
      {items.map((node, index) => {
        const key =
          isValidElement(node) && node.key != null
            ? String(node.key)
            : `board-${index}`;
        const wide = !dense && !fixed && cardSpansWide(ratioOf(node));
        return (
          <motion.div
            key={key}
            className={wide ? "col-span-2" : undefined}
            initial={reduce ? false : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.34,
              delay: reduce ? 0 : Math.min(index * 0.045, 0.45),
              ease,
            }}
          >
            {node}
          </motion.div>
        );
      })}
    </div>
  );
}
