import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Landing sections stay visible in the first HTML paint.
 * Fade-in from opacity 0 was delaying LCP and Speed Index until hydration.
 */
export function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return <div className={cn("w-full", className)}>{children}</div>;
}

export function RevealStagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  return <div className={className}>{children}</div>;
}

export function RevealItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
  soft?: boolean;
}) {
  return <div className={className}>{children}</div>;
}

export function useSectionReveal() {
  return {};
}
