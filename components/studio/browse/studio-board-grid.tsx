"use client";

import {
  Children,
  isValidElement,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "motion/react";

import { toAspectRatio } from "@/lib/ratio";
import { cardSpansWide } from "@/components/studio/browse/slide-stack-preview";
import {
  STUDIO_BOARD,
  studioBoardClass,
} from "@/components/studio/browse/studio-board-layout";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

function ratioOf(child: ReactNode): number {
  if (!isValidElement(child)) return 4 / 5;
  const props = child.props as {
    ratio?: unknown;
    project?: { aspectRatio?: unknown };
    item?: { aspectRatio?: unknown };
  };
  if (props.ratio != null) return toAspectRatio(props.ratio);
  if (props.item?.aspectRatio != null) return toAspectRatio(props.item.aspectRatio);
  if (props.project) return toAspectRatio(props.project.aspectRatio);
  return 4 / 5;
}

export function StudioBoardGrid({
  children,
  /** Override desktop columns; default is `STUDIO_BOARD.columns`. */
  columns = STUDIO_BOARD.columns,
  className,
}: {
  children: ReactNode;
  columns?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const items = Children.toArray(children);

  return (
    <div className={cn(studioBoardClass({ columns }), className)}>
      {items.map((node, index) => {
        const key =
          isValidElement(node) && node.key != null
            ? String(node.key)
            : `board-${index}`;
        const wide = cardSpansWide(ratioOf(node));
        return (
          <motion.div
            key={key}
            className={wide ? STUDIO_BOARD.wideSpanClass : undefined}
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
