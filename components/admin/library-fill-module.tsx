"use client";

import * as React from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type AnalyzedImage = {
  name: string;
  dataUrl: string;
  mimeType: string;
  width: number | null;
  height: number | null;
  title: string;
  description: string;
  details: string;
};

async function adminJson<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`/api/admin/${path}`, init);
  const data = (await response.json()) as {
    success?: boolean;
    error?: { message?: string };
  } & T;
  if (!response.ok || data.success === false) {
    throw new Error(data.error?.message || "Request failed");
  }
  return data;
}

export function LibraryFillModule({ permissions }: { permissions: string[] }) {
  const canFill = permissions.includes("gallery.moderate");
  const [items, setItems] = React.useState<AnalyzedImage[]>([]);
  const [fillId, setFillId] = React.useState<string | null>(null);
  const [carouselTitle, setCarouselTitle] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  if (!canFill) {
    return <p className="p-6 text-sm text-muted-foreground">No access.</p>;
  }

  const analyze = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      const form = new FormData();
      for (const file of Array.from(files).slice(0, 8)) {
        form.append("images", file);
      }
      const result = await adminJson<{ fillId?: string; items: AnalyzedImage[] }>(
        "library/analyze",
        { method: "POST", body: form },
      );
      setItems(result.items);
      setFillId(result.fillId ?? null);
      setCarouselTitle(result.items[0]?.title ?? "");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Analyze failed");
    } finally {
      setBusy(false);
    }
  };

  const publish = async (mode: "images" | "carousel" | "assets") => {
    if (items.length === 0) return;
    setBusy(true);
    try {
      const result = await adminJson<{ ids: string[]; canvasId?: string }>(
        "library/publish",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            mode,
            fillId: fillId ?? undefined,
            title: carouselTitle || items[0]?.title,
            description: items[0]?.description,
            details: items[0]?.details,
            items: items.map((item) => ({
              name: item.name,
              dataUrl: fillId ? undefined : item.dataUrl,
              title: item.title,
              description: item.description,
              details: item.details,
            })),
          }),
        },
      );
      toast.success(
        mode === "assets"
          ? `Saved ${result.ids.length} assets`
          : mode === "carousel"
            ? "Carousel published"
            : `Published ${result.ids.length} images`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Publish failed");
    } finally {
      setBusy(false);
    }
  };

  const patch = (index: number, next: Partial<AnalyzedImage>) => {
    setItems((current) =>
      current.map((item, i) => (i === index ? { ...item, ...next } : item)),
    );
  };

  return (
    <div className="flex flex-col gap-5 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Library fill</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Upload images. The server writes a title, description, and details.
          Edit the copy, then publish each image, one carousel, or save them to
          your assets.
        </p>
      </div>

      <label className="flex w-fit cursor-pointer items-center">
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            void analyze(event.target.files);
            event.target.value = "";
          }}
        />
        <span className="inline-flex h-9 items-center rounded-md bg-muted/40 px-3.5 text-[13px] font-normal text-foreground hover:bg-muted/60">
          {busy ? "Working…" : "Upload images"}
        </span>
      </label>

      {items.length > 1 ? (
        <Input
          value={carouselTitle}
          onChange={(event) => setCarouselTitle(event.target.value)}
          placeholder="Carousel title"
          aria-label="Carousel title"
        />
      ) : null}

      <div className="grid gap-4">
        {items.map((item, index) => (
          <article
            key={`${item.name}-${index}`}
            className="grid gap-3 rounded-2xl bg-muted/30 p-3 sm:grid-cols-[140px_1fr]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.dataUrl}
              alt=""
              className="h-36 w-full rounded-md object-cover sm:h-full"
            />
            <div className="grid gap-2">
              <Input
                value={item.title}
                onChange={(event) => patch(index, { title: event.target.value })}
                aria-label="Title"
              />
              <Textarea
                value={item.description}
                onChange={(event) =>
                  patch(index, { description: event.target.value })
                }
                className="min-h-16 rounded-md border-none bg-muted/40 text-[13px] shadow-none"
                aria-label="Description"
              />
              <Textarea
                value={item.details}
                onChange={(event) => patch(index, { details: event.target.value })}
                className="min-h-20 rounded-md border-none bg-muted/40 text-[13px] shadow-none"
                aria-label="Details"
              />
            </div>
          </article>
        ))}
      </div>

      {items.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={busy} onClick={() => void publish("images")}>
            Publish as images
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() => void publish("carousel")}
          >
            Publish as carousel
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() => void publish("assets")}
          >
            Save to my assets
          </Button>
        </div>
      ) : null}
    </div>
  );
}
