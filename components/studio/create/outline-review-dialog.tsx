"use client";

import { useEffect, useState } from "react";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { TrashIcon as Trash2 } from "@/components/icons/trash";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { CarouselOutline, OutlineSlide } from "@/lib/ai/types";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  outline: CarouselOutline | null;
  busy?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (outline: CarouselOutline) => void;
};

function rebuildSeed(outline: Omit<CarouselOutline, "seedText">): string {
  const lines: string[] = [];
  if (outline.title.trim()) lines.push(`Title: ${outline.title.trim()}`);
  if (outline.summary.trim()) lines.push(`Summary: ${outline.summary.trim()}`);
  outline.slides.forEach((slide, i) => {
    const heading = slide.heading.trim();
    const body = slide.body.trim();
    let chunk = `${i + 1}. [${slide.role || "point"}] ${heading || `Slide ${i + 1}`}`;
    if (body) chunk += ` — ${body}`;
    lines.push(chunk);
  });
  return lines.join("\n").slice(0, 8000);
}

export function OutlineReviewDialog({
  open,
  outline,
  busy,
  onOpenChange,
  onConfirm,
}: Props) {
  const [draft, setDraft] = useState<CarouselOutline | null>(null);

  useEffect(() => {
    if (open && outline) setDraft(structuredClone(outline));
  }, [open, outline]);

  if (!draft) return null;

  const updateSlide = (index: number, patch: Partial<OutlineSlide>) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const slides = prev.slides.map((slide, i) =>
        i === index ? { ...slide, ...patch } : slide,
      );
      const next = { ...prev, slides };
      return { ...next, seedText: rebuildSeed(next) };
    });
  };

  const addSlide = () => {
    setDraft((prev) => {
      if (!prev || prev.slides.length >= 20) return prev;
      const slides = [
        ...prev.slides.slice(0, -1),
        { role: "point", heading: "", body: "" },
        prev.slides[prev.slides.length - 1] ?? {
          role: "cta",
          heading: "Save this",
          body: "",
        },
      ];
      if (slides.length > 0) {
        slides[0] = { ...slides[0], role: "cover" };
        slides[slides.length - 1] = { ...slides[slides.length - 1], role: "cta" };
      }
      const next = { ...prev, slides };
      return { ...next, seedText: rebuildSeed(next) };
    });
  };

  const removeSlide = (index: number) => {
    setDraft((prev) => {
      if (!prev || prev.slides.length <= 2) return prev;
      const slides = prev.slides.filter((_, i) => i !== index);
      if (slides.length > 0) {
        slides[0] = { ...slides[0], role: "cover" };
        slides[slides.length - 1] = { ...slides[slides.length - 1], role: "cta" };
      }
      const next = { ...prev, slides };
      return { ...next, seedText: rebuildSeed(next) };
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "flex w-full flex-col gap-0 overflow-hidden p-0",
          "max-h-[100dvh] max-w-[calc(100%-1rem)] rounded-2xl",
          "sm:max-h-[min(90dvh,880px)] sm:max-w-3xl sm:rounded-3xl",
        )}
      >
        <DialogHeader className="shrink-0 border-b border-border/40 px-4 py-3.5 text-left sm:px-5 sm:py-4">
          <DialogTitle className="pr-8">Plan the carousel</DialogTitle>
          <DialogDescription className="text-[12px] sm:text-[13px]">
            Edit the outline from the article, then generate the design.
            {draft.sourceTitle ? ` Source: ${draft.sourceTitle}` : null}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <p className="text-[12px] text-muted-foreground">Topic</p>
              <Input
                value={draft.topic}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev
                      ? {
                          ...prev,
                          topic: e.target.value,
                          seedText: rebuildSeed({
                            ...prev,
                            topic: e.target.value,
                          }),
                        }
                      : prev,
                  )
                }
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <p className="text-[12px] text-muted-foreground">Summary</p>
              <Textarea
                value={draft.summary}
                rows={3}
                className="min-h-20 resize-y"
                onChange={(e) =>
                  setDraft((prev) =>
                    prev
                      ? {
                          ...prev,
                          summary: e.target.value,
                          seedText: rebuildSeed({
                            ...prev,
                            summary: e.target.value,
                          }),
                        }
                      : prev,
                  )
                }
              />
            </div>
          </div>

          <div className="space-y-3">
            {draft.slides.map((slide, index) => (
              <div
                key={`${index}-${slide.role}`}
                className="space-y-2 rounded-md bg-muted/40 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[12px] font-medium text-muted-foreground">
                    Slide {index + 1}
                    <span className="ml-2 font-normal opacity-70">
                      {slide.role}
                    </span>
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="size-8 p-0"
                    disabled={draft.slides.length <= 2}
                    onClick={() => removeSlide(index)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
                <Input
                  placeholder="Headline"
                  value={slide.heading}
                  onChange={(e) =>
                    updateSlide(index, { heading: e.target.value })
                  }
                />
                <Textarea
                  placeholder="Supporting line"
                  rows={2}
                  value={slide.body}
                  onChange={(e) =>
                    updateSlide(index, { body: e.target.value })
                  }
                />
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="rounded-md"
            disabled={draft.slides.length >= 20}
            onClick={addSlide}
          >
            <Plus className={cn("size-4")} />
            Add slide
          </Button>

          <div className="space-y-1.5 border-t border-border/40 pt-4">
            <p className="text-[12px] text-muted-foreground">
              Post caption (draft)
            </p>
            <Textarea
              rows={3}
              value={draft.caption}
              onChange={(e) =>
                setDraft((prev) =>
                  prev ? { ...prev, caption: e.target.value } : prev,
                )
              }
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                placeholder="CTA"
                value={draft.cta}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev ? { ...prev, cta: e.target.value } : prev,
                  )
                }
              />
              <Input
                placeholder="hashtags (space separated)"
                value={draft.hashtags.map((tag) => `#${tag}`).join(" ")}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev
                      ? {
                          ...prev,
                          hashtags: e.target.value
                            .split(/\s+/)
                            .map((tag) => tag.replace(/^#/, "").trim())
                            .filter(Boolean),
                        }
                      : prev,
                  )
                }
              />
            </div>
          </div>
        </div>

        <DialogFooter className="shrink-0 flex-col-reverse gap-2 border-t border-border/40 px-4 py-3 sm:flex-row sm:px-5">
          <Button
            type="button"
            variant="ghost"
            className="w-full sm:w-auto"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="w-full sm:w-auto"
            disabled={busy || draft.slides.every((s) => !s.heading.trim())}
            onClick={() =>
              onConfirm({
                ...draft,
                seedText: rebuildSeed(draft),
                slides: draft.slides.map((slide, i, all) => ({
                  ...slide,
                  role:
                    i === 0
                      ? "cover"
                      : i === all.length - 1
                        ? "cta"
                        : slide.role || "point",
                })),
              })
            }
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : null}
            Generate design
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
