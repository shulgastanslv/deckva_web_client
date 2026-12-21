"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";

import {
  EmptyState,
  ErrorState,
  TableSkeleton,
  notifyError,
} from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { adminFetch } from "@/lib/admin/client";
import { cn } from "@/lib/utils";

type SeedItem = {
  id: string;
  batchId: string;
  style: string;
  styleLabel: string;
  topic: string;
  language: string;
  title: string;
  description: string | null;
  details: string | null;
  previewUrls: string[];
  publicWorkId: string | null;
  createdAt: string;
};

type SeedList = {
  styles: Array<{ id: string; key: string; label: string }>;
  catalogTopics: Record<"ru" | "en" | "be", Array<{ style: string; topic: string }>>;
  items: SeedItem[];
};

type PlanItem = { style: string; styleKey: string; topic: string };

function newBatchId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 24);
  }
  return `seed${Date.now().toString(36)}`;
}

export function AdminSeedModule() {
  const [topics, setTopics] = React.useState("");
  const [language, setLanguage] = React.useState<"ru" | "en" | "be">("ru");
  const [slidesCount, setSlidesCount] = React.useState(6);
  const [items, setItems] = React.useState<SeedItem[]>([]);
  const [catalogTopics, setCatalogTopics] = React.useState<
    Record<"ru" | "en" | "be", string[]>
  >({ ru: [], en: [], be: [] });
  const itemsRef = React.useRef<SeedItem[]>([]);
  React.useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [running, setRunning] = React.useState(false);
  const [publishing, setPublishing] = React.useState(false);
  const [progress, setProgress] = React.useState<string | null>(null);
  const stopRef = React.useRef(false);

  const load = React.useCallback(async () => {
    setError(null);
    const data = await adminFetch<SeedList>("seed");
    setItems(data.items);
    setCatalogTopics({
      ru: data.catalogTopics.ru.map((row) => row.topic),
      en: data.catalogTopics.en.map((row) => row.topic),
      be: data.catalogTopics.be.map((row) => row.topic),
    });
    setSelected((current) =>
      current.filter((id) => data.items.some((item) => item.id === id)),
    );
  }, []);

  React.useEffect(() => {
    void load()
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Request failed");
      })
      .finally(() => setLoading(false));
  }, [load]);

  const unpublished = items.filter((item) => !item.publicWorkId);
  const selectedUnpublished = unpublished.filter((item) =>
    selected.includes(item.id),
  );

  async function generateAll() {
    stopRef.current = false;
    setRunning(true);
    setProgress("Planning…");
    try {
      const plan = await adminFetch<{ items: PlanItem[] }>("seed/plan", {
        method: "POST",
        body: JSON.stringify({ topics, language }),
      });
      const batchId = newBatchId();
      const queue = plan.items;
      for (let index = 0; index < queue.length; index += 1) {
        if (stopRef.current) break;
        const step = queue[index]!;
        setProgress(
          `${index + 1}/${queue.length} · ${step.style} · ${step.topic}`,
        );
        try {
          const result = await adminFetch<{ item: SeedItem }>("seed/generate", {
            method: "POST",
            body: JSON.stringify({
              batchId,
              style: step.style,
              topic: step.topic,
              language,
              slidesCount,
            }),
          });
          setItems((current) => [
            result.item,
            ...current.filter((item) => item.id !== result.item.id),
          ]);
          setSelected((current) =>
            current.includes(result.item.id)
              ? current
              : [...current, result.item.id],
          );
        } catch (err) {
          notifyError(err);
        }
      }
      await load();
      toast.success(stopRef.current ? "Generation stopped" : "Generation finished");
    } catch (err) {
      notifyError(err);
    } finally {
      setRunning(false);
      setProgress(null);
    }
  }

  async function saveItem(item: SeedItem) {
    try {
      const result = await adminFetch<{ item: SeedItem }>(`seed/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: item.title,
          description: item.description,
          details: item.details,
        }),
      });
      setItems((current) =>
        current.map((row) => (row.id === item.id ? result.item : row)),
      );
    } catch (err) {
      notifyError(err);
    }
  }

  async function publish(ids: string[]) {
    if (ids.length === 0) return;
    setPublishing(true);
    try {
      for (const id of ids) {
        const item = items.find((row) => row.id === id);
        if (item && !item.publicWorkId) await saveItem(item);
      }
      const result = await adminFetch<{
        published: Array<{ id: string; publicWorkId: string }>;
      }>("seed/publish", {
        method: "POST",
        body: JSON.stringify({ ids }),
      });
      const byCanvas = new Map(
        result.published.map((row) => [row.id, row.publicWorkId]),
      );
      setItems((current) =>
        current.map((item) =>
          byCanvas.has(item.id)
            ? { ...item, publicWorkId: byCanvas.get(item.id) ?? item.publicWorkId }
            : item,
        ),
      );
      toast.success(`Published ${result.published.length}`);
    } catch (err) {
      notifyError(err);
    } finally {
      setPublishing(false);
    }
  }

  if (loading) return <TableSkeleton rows={6} />;
  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setLoading(true);
          void load()
            .catch((err: unknown) => {
              setError(err instanceof Error ? err.message : "Request failed");
            })
            .finally(() => setLoading(false));
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-[20px] tracking-tight">Seed carousels</h1>
        <p className="text-[13px] text-muted-foreground">
          Walks every catalog style, one topic at a time.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-md bg-muted/20 p-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] text-muted-foreground">
            Topics, one per line. Leave empty to use catalog prompts.
          </span>
          <Textarea
            value={topics}
            onChange={(event) => setTopics(event.target.value)}
            placeholder={"Quiet product craft\nHow teams ship in 2026\nA checklist for first clients"}
            className="min-h-28 rounded-md border-none bg-muted/40 shadow-none"
            disabled={running}
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={language}
            onValueChange={(value) => {
              if (value === "ru" || value === "en" || value === "be") {
                setLanguage(value);
              }
            }}
            disabled={running}
          >
            <SelectTrigger className="w-32" aria-label="Language">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ru">Russian</SelectItem>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="be">Belarusian</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={String(slidesCount)}
            onValueChange={(value) => {
              const next = Number(value);
              if (Number.isFinite(next)) setSlidesCount(next);
            }}
            disabled={running}
          >
            <SelectTrigger className="w-32" aria-label="Slides">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[4, 5, 6, 7, 8, 10].map((count) => (
                <SelectItem key={count} value={String(count)}>
                  {count} slides
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="secondary"
            disabled={running}
            onClick={() => setTopics(catalogTopics[language].join("\n"))}
          >
            Fill catalog topics
          </Button>
          {running ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                stopRef.current = true;
              }}
            >
              Stop
            </Button>
          ) : (
            <Button type="button" onClick={() => void generateAll()}>
              Generate all styles
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            disabled={publishing || running || unpublished.length === 0}
            onClick={() =>
              void publish(
                selectedUnpublished.length > 0
                  ? selectedUnpublished.map((item) => item.id)
                  : unpublished.map((item) => item.id),
              )
            }
          >
            {publishing ? "Publishing…" : "Publish"}
          </Button>
        </div>
        {progress ? (
          <p className="text-[13px] text-muted-foreground">{progress}</p>
        ) : null}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No seed carousels yet"
          description="Generate walks every style, then Publish adds the works to the public feed."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const preview = item.previewUrls[0];
            const checked = selected.includes(item.id);
            return (
              <article
                key={item.id}
                className="flex flex-col gap-2 rounded-md bg-muted/20 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <label className="flex items-center gap-2 text-[13px]">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={Boolean(item.publicWorkId)}
                      onChange={(event) => {
                        setSelected((current) =>
                          event.target.checked
                            ? [...current, item.id]
                            : current.filter((id) => id !== item.id),
                        );
                      }}
                    />
                    <span>{item.styleLabel}</span>
                  </label>
                  <span
                    className={cn(
                      "text-[12px]",
                      item.publicWorkId
                        ? "text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    {item.publicWorkId ? "Published" : "Draft"}
                  </span>
                </div>
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview}
                    alt=""
                    className="h-40 w-full rounded-md object-cover"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center rounded-md bg-muted/40 text-[13px] text-muted-foreground">
                    No preview
                  </div>
                )}
                <p className="text-[12px] text-muted-foreground">{item.topic}</p>
                <Input
                  value={item.title}
                  disabled={Boolean(item.publicWorkId) || publishing}
                  aria-label={`Title for ${item.styleLabel}`}
                  onChange={(event) => {
                    const title = event.target.value;
                    setItems((current) =>
                      current.map((row) =>
                        row.id === item.id ? { ...row, title } : row,
                      ),
                    );
                  }}
                  onBlur={() => {
                    const latest = itemsRef.current.find((row) => row.id === item.id);
                    if (latest && !latest.publicWorkId) void saveItem(latest);
                  }}
                />
                <Textarea
                  value={item.description ?? ""}
                  disabled={Boolean(item.publicWorkId) || publishing}
                  aria-label={`Description for ${item.styleLabel}`}
                  className="min-h-20 rounded-md border-none bg-muted/40 shadow-none"
                  onChange={(event) => {
                    const description = event.target.value;
                    setItems((current) =>
                      current.map((row) =>
                        row.id === item.id ? { ...row, description } : row,
                      ),
                    );
                  }}
                  onBlur={() => {
                    const latest = itemsRef.current.find((row) => row.id === item.id);
                    if (latest && !latest.publicWorkId) void saveItem(latest);
                  }}
                />
                <Textarea
                  value={item.details ?? ""}
                  disabled={Boolean(item.publicWorkId) || publishing}
                  aria-label={`Details for ${item.styleLabel}`}
                  className="min-h-16 rounded-md border-none bg-muted/40 shadow-none"
                  onChange={(event) => {
                    const details = event.target.value;
                    setItems((current) =>
                      current.map((row) =>
                        row.id === item.id ? { ...row, details } : row,
                      ),
                    );
                  }}
                  onBlur={() => {
                    const latest = itemsRef.current.find((row) => row.id === item.id);
                    if (latest && !latest.publicWorkId) void saveItem(latest);
                  }}
                />
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="secondary" asChild>
                    <Link href={`/admin/canvases?id=${item.id}`}>Canvas</Link>
                  </Button>
                  {item.publicWorkId ? (
                    <Button type="button" variant="secondary" asChild>
                      <Link href={`/admin/gallery?id=${item.publicWorkId}`}>
                        Public work
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      disabled={publishing || running}
                      onClick={() => void publish([item.id])}
                    >
                      Publish
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
