"use client";

import {
  Children,
  isValidElement,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "motion/react";

import { toAspectRatio } from "@/lib/ratio";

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

export function StudioBoardGrid({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const columnCount = useColumnCount();
  const items = Children.toArray(children);

  const columns = useMemo(() => {
    const cols: { node: ReactNode; index: number }[][] = Array.from(
      { length: columnCount },
      () => [],
    );
    const heights = new Array(columnCount).fill(0);

    items.forEach((node, index) => {
      const ratio = ratioOf(node);
      // приблизительная высота: картинка (1/ratio) + блок подписи
      const estimate = 1 / ratio + 0.6;

      let target = 0;
      for (let i = 1; i < columnCount; i++) {
        if (heights[i] < heights[target]) target = i;
      }
      cols[target].push({ node, index });
      heights[target] += estimate;
    });

    return cols;
  }, [items, columnCount]);

  return (
    <div className="flex items-start gap-5">
      {columns.map((column, ci) => (
        <div key={ci} className="flex min-w-0 flex-1 flex-col gap-8">
          {column.map(({ node, index }) => {
            const key =
              isValidElement(node) && node.key != null
                ? String(node.key)
                : `board-${index}`;
            return (
              <motion.div
                key={key}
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
      ))}
    </div>
  );
}