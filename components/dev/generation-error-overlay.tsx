"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import {
  closeGenerationErrorOverlay,
  useGenerationErrorOverlay,
} from "@/lib/studio/generation-error-store";
import type { UpstreamErrorFrame } from "@/lib/ai/upstream-error";
import { cn } from "@/lib/utils";

function uniqueFiles(frames: UpstreamErrorFrame[]): string[] {
  const files: string[] = [];
  const seen = new Set<string>();
  for (const frame of frames) {
    const file = frame.file.trim();
    if (!file || seen.has(file)) continue;
    seen.add(file);
    files.push(file);
  }
  return files;
}

export function GenerationErrorOverlay() {
  const error = useGenerationErrorOverlay();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!error) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeGenerationErrorOverlay();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [error]);

  if (!mounted || !error || typeof document === "undefined") return null;

  const detail = error.detail;
  const frames = detail?.frames ?? [];
  const files = uniqueFiles(frames);
  const stackFrames = frames.slice().reverse();
  const meta = [detail?.code, detail?.phase].filter(Boolean).join(" · ");

  return createPortal(
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="generation-error-title"
      className="fixed inset-0 z-[200] flex items-start justify-center overflow-y-auto bg-black/55 p-4 sm:p-8"
      onClick={closeGenerationErrorOverlay}
    >
      <div
        className={cn(
          "relative my-auto w-full max-w-3xl overflow-hidden rounded-md border border-red-500/40 bg-[#1f1f1f] text-[#fafafa] shadow-none",
          "font-mono",
        )}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/10 bg-[#2a1215] px-4 py-3">
          <div className="min-w-0 space-y-1">
            <p className="text-[11px] font-normal tracking-wide text-red-300/90 uppercase">
              Runtime Error{meta ? ` · ${meta}` : ""}
            </p>
            <h2
              id="generation-error-title"
              className="text-[15px] leading-snug font-normal break-words text-red-100"
            >
              {error.title}
            </h2>
            {error.description ? (
              <p className="text-[12px] leading-relaxed text-white/65">
                {error.description}
              </p>
            ) : null}
          </div>
          <Button
            type="button"
            size="icon-xs"
            variant="ghost"
            aria-label="Close"
            onClick={closeGenerationErrorOverlay}
            className="shrink-0 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="size-5 stroke-[1.5]" />
          </Button>
        </div>

        <div className="max-h-[min(70dvh,640px)] space-y-4 overflow-y-auto px-4 py-4 text-[12px] leading-relaxed">
          {detail?.coraRunId ? (
            <p className="text-white/55">
              coraRunId:{" "}
              <span className="text-white/85">{detail.coraRunId}</span>
            </p>
          ) : null}

          {files.length > 0 ? (
            <section className="space-y-2">
              <h3 className="text-[11px] tracking-wide text-white/45 uppercase">
                Files
              </h3>
              <ul className="space-y-1 rounded-md bg-black/35 px-3 py-2">
                {files.map((file) => (
                  <li key={file} className="truncate text-[#9cdcfe]">
                    {file}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {stackFrames.length > 0 ? (
            <section className="space-y-2">
              <h3 className="text-[11px] tracking-wide text-white/45 uppercase">
                Call stack
              </h3>
              <ol className="space-y-2">
                {stackFrames.map((frame, index) => (
                  <li
                    key={`${frame.file}:${frame.line}:${frame.function}:${index}`}
                    className="rounded-md bg-black/35 px-3 py-2"
                  >
                    <p className="text-white/90">
                      {frame.function}
                      <span className="text-white/40"> @ </span>
                      <span className="text-[#9cdcfe]">
                        {frame.file}:{frame.line}
                      </span>
                    </p>
                    {frame.code ? (
                      <pre className="mt-1 overflow-x-auto text-[11px] text-white/55">
                        {frame.code}
                      </pre>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {detail?.stack ? (
            <section className="space-y-2">
              <h3 className="text-[11px] tracking-wide text-white/45 uppercase">
                Stack trace
              </h3>
              <pre className="overflow-x-auto whitespace-pre-wrap rounded-md bg-black/35 px-3 py-2 text-[11px] text-white/70">
                {detail.stack}
              </pre>
            </section>
          ) : null}

          {!detail?.stack && frames.length === 0 ? (
            <p className="text-white/55">
              No stack trace from the AI server. Restart deckva_ai with
              DECKVA_DEBUG=1 to include frames.
            </p>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}
