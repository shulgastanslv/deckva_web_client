"use client";

import type { RefObject } from "react";

import { cn } from "@/lib/utils";

export function PromptTextarea({
  textareaRef,
  value,
  busy,
  isPhone,
  showPlaceholder,
  placeholderIndex,
  rotatingPlaceholder,
  topicLabel,
  tabAcceptHint,
  tabAccept,
  onChange,
  onSubmit,
  onAcceptPlaceholder,
}: {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
  busy: boolean;
  isPhone: boolean;
  showPlaceholder: boolean;
  placeholderIndex: number;
  rotatingPlaceholder: string;
  topicLabel: string;
  tabAcceptHint: string;
  tabAccept: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  onAcceptPlaceholder: () => void;
}) {
  return (
    <div className="relative min-w-0 w-full px-0.5 sm:min-h-12 sm:py-1">
      {showPlaceholder ? (
        <span
          key={placeholderIndex}
          aria-hidden
          className="pointer-events-none block pr-14 text-[15px] leading-6 text-muted-foreground animate-[ui-fade-up_0.35s_ease-out] motion-reduce:animate-none sm:pr-16"
        >
          {rotatingPlaceholder}
        </span>
      ) : null}
      {showPlaceholder ? (
        <kbd
          className="pointer-events-none absolute top-1 right-0.5 hidden h-7 items-center rounded-md border border-border/50 bg-background px-2.5 text-[12px] font-normal text-muted-foreground sm:inline-flex"
          title={tabAcceptHint}
        >
          {tabAccept}
        </kbd>
      ) : null}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => {
          const next = e.target.value;
          onChange(isPhone ? next.replace(/\n/g, " ") : next);
        }}
        disabled={busy}
        rows={1}
        placeholder=""
        aria-label={topicLabel}
        className={cn(
          "relative z-[1] block w-full min-w-0 resize-none border-none bg-transparent py-0 text-[15px] leading-6 text-foreground shadow-none outline-none disabled:opacity-60",
          showPlaceholder && "absolute inset-0 h-full",
          isPhone && !showPlaceholder
            ? "h-6 max-h-6 overflow-x-auto overflow-y-hidden"
            : "min-h-6 max-h-36 overflow-y-auto sm:pr-16",
        )}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSubmit();
          }
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            onSubmit();
          }
          if (isPhone && e.key === "Enter" && e.shiftKey) {
            e.preventDefault();
          }
          if (
            e.key === "Tab" &&
            !e.shiftKey &&
            !value.trim() &&
            rotatingPlaceholder
          ) {
            e.preventDefault();
            onAcceptPlaceholder();
          }
        }}
      />
    </div>
  );
}
