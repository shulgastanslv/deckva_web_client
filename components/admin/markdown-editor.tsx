"use client";

import { useState } from "react";

import { MarkdownBody } from "@/components/chat/markdown-body";
import { cn } from "@/lib/utils";

type Mode = "write" | "preview";

export function MarkdownEditor({
  value,
  onChange,
  placeholder = "Write in Markdown…",
  rows = 12,
  required,
  className,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  rows?: number;
  required?: boolean;
  className?: string;
}) {
  const [mode, setMode] = useState<Mode>("write");

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center gap-1">
        {(
          [
            { id: "write" as const, label: "Write" },
            { id: "preview" as const, label: "Preview" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id)}
            className={cn(
              "h-8 rounded-md px-3 text-[13px] font-normal transition-colors",
              mode === tab.id
                ? "bg-muted/60 text-foreground"
                : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
        <span className="ml-auto text-[11px] text-muted-foreground">
          Markdown
        </span>
      </div>

      {mode === "write" ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          rows={rows}
          className="w-full resize-y rounded-md bg-muted/40 px-3.5 py-3 font-mono text-[13px] leading-relaxed outline-none placeholder:font-sans placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/20"
        />
      ) : (
        <div className="min-h-[12rem] rounded-md bg-muted/30 px-3.5 py-3">
          {value.trim() ? (
            <MarkdownBody source={value} />
          ) : (
            <p className="text-[13px] text-muted-foreground">Nothing to preview.</p>
          )}
        </div>
      )}
    </div>
  );
}
