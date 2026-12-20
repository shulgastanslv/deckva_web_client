"use client";

import { useState } from "react";

import { CopyIcon as Copy } from "@/components/icons/copy";
import { PencilIcon as Pencil } from "@/components/icons/pencil";
import { RefreshIcon as Refresh } from "@/components/icons/refresh";
import { ThumbsDownIcon as ThumbsDown } from "@/components/icons/thumbs-down";
import { ThumbsUpIcon as ThumbsUp } from "@/components/icons/thumbs-up";
import { cn } from "@/lib/utils";

type Vote = "up" | "down" | null;

export function ChatMessageToolbar({
  disabled,
  showEdit = true,
  showRefresh = true,
  onEdit,
  onRefresh,
  onCopy,
  labels,
}: {
  disabled?: boolean;
  showEdit?: boolean;
  showRefresh?: boolean;
  onEdit?: () => void;
  onRefresh?: () => void;
  onCopy?: () => void;
  labels: {
    edit: string;
    regenerate: string;
    copy: string;
    thumbsUp: string;
    thumbsDown: string;
  };
}) {
  const [vote, setVote] = useState<Vote>(null);

  const iconBtn =
    "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/20 disabled:pointer-events-none disabled:opacity-40";

  return (
    <div className="mt-2 flex items-center gap-0.5">
      {showEdit ? (
        <button
          type="button"
          className={iconBtn}
          aria-label={labels.edit}
          title={labels.edit}
          disabled={disabled}
          onClick={() => onEdit?.()}
        >
          <Pencil className="size-4 stroke-[1.5]" />
        </button>
      ) : null}
      {onCopy ? (
        <button
          type="button"
          className={iconBtn}
          aria-label={labels.copy}
          title={labels.copy}
          disabled={disabled}
          onClick={() => onCopy()}
        >
          <Copy className="size-4 stroke-[1.5]" />
        </button>
      ) : null}
      {showRefresh ? (
        <button
          type="button"
          className={iconBtn}
          aria-label={labels.regenerate}
          title={labels.regenerate}
          disabled={disabled}
          onClick={() => onRefresh?.()}
        >
          <Refresh className="size-4 stroke-[1.5]" />
        </button>
      ) : null}
      <button
        type="button"
        className={cn(iconBtn, vote === "up" && "text-foreground")}
        aria-label={labels.thumbsUp}
        title={labels.thumbsUp}
        aria-pressed={vote === "up"}
        onClick={() => setVote((prev) => (prev === "up" ? null : "up"))}
      >
        <ThumbsUp
          className="size-4 stroke-[1.5]"
          variant={vote === "up" ? "solid" : "outline"}
        />
      </button>
      <button
        type="button"
        className={cn(iconBtn, vote === "down" && "text-foreground")}
        aria-label={labels.thumbsDown}
        title={labels.thumbsDown}
        aria-pressed={vote === "down"}
        onClick={() => setVote((prev) => (prev === "down" ? null : "down"))}
      >
        <ThumbsDown
          className="size-4 stroke-[1.5]"
          variant={vote === "down" ? "solid" : "outline"}
        />
      </button>
    </div>
  );
}
