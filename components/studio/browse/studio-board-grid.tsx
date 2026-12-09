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

function getColumnCount(width: number) {
  // те же брейкпоинты, что были в grid-cols: 2 / 3 / 2 / 3 / 5
  if (width >= 1280) return 5;
  if (width >= 1024) return 3;
  if (width >= 768) return 2;
  if (width >= 640) return 3;
  return 2;
}

function useColumnCount() {
  const [count, setCount] = useState(2);
  useEffect(() => {
    const update = () => setCount(getColumnCount(window.innerWidth));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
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

function gridCols(count: number) {
  if (count >= 5) return "grid-cols-4";
  if (count === 3) return "grid-cols-2";
  return "grid-cols-2";
}

export function StudioBoardGrid({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const columnCount = useColumnCount();
  const items = Children.toArray(children);

  return (
    <div className={cn("grid items-start gap-x-5 gap-y-8", gridCols(columnCount))}>
      {items.map((node, index) => {
        const key =
          isValidElement(node) && node.key != null
            ? String(node.key)
            : `board-${index}`;
        const wide = cardSpansWide(ratioOf(node));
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