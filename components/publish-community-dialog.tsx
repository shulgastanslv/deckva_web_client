"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { CheckIcon as Check } from "@/components/icons/check";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { XIcon as X } from "@/components/icons/x";
import { useTranslations } from "next-intl";

import {
  getProjectCommunityMeta,
  publishProjectToCommunity,
  unpublishProject,
  type CommunityProjectMeta,
} from "@/actions/community";
import { saveProjectThumbnails } from "@/actions/projects";
import {
  isCommunityCategory,
  type CommunityCategory,
} from "@/lib/community/categories";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CommunityCategoryDropdown } from "@/components/studio/browse/community-category-dropdown";
import {
  sidebarFieldInput,
  sidebarTextarea,
} from "@/components/canvas/sidebar/sidebar-ui";
import { messages } from "@/lib/messages";
import { signalNotificationsChanged } from "@/lib/notifications/client";
import { reportError } from "@/lib/report-error";
import { useSlidesController } from "@/context/canvas-manager";
import { useCanvasStore } from "@/store/useCanvasStore";
import { useProject } from "@/hooks/use-project";
import { THUMB_TARGET_WIDTH } from "@/lib/canvas/thumbnail";
import { renderSlidesToImages } from "@/lib/export/carousel";
import { cn } from "@/lib/utils";

interface PublishCommunityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAuthRequired?: () => void;
}

async function captureThumbnails(): Promise<Array<string | null>> {
  const state = useCanvasStore.getState();
  const slides = state.slides.map((slide) => ({
    id: slide.id,
    canvasJSON: slide.canvasJSON,
  }));
  if (slides.length === 0) return [];

  const width = Math.max(1, state.canvasDimensions.width);
  const thumbs = await renderSlidesToImages(slides, state.canvasDimensions, {
    format: "jpeg",
    quality: 0.72,
    multiplier: Math.min(1, Math.max(0.05, THUMB_TARGET_WIDTH / width)),
  });
  return slides.map(
    (slide) => thumbs.find((shot) => shot.id === slide.id)?.dataUrl ?? null,
  );
}

function formatWhen(iso: string | null) {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

export function PublishCommunityDialog({
  open,
  onOpenChange,
  onAuthRequired,
}: PublishCommunityDialogProps) {
  const t = useTranslations("dialogs.publish");
  const tc = useTranslations("common");
  const { status } = useSession();
  const slidesController = useSlidesController();
  const { currentProjectId, persist } = useProject();

  const projectTitle = useCanvasStore((s) => s.projectTitle);
  const slides = useCanvasStore((s) => s.slides);
  const currentRatio = useCanvasStore((s) => s.currentRatio);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [doneLabel, setDoneLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<CommunityProjectMeta | null>(null);
  const [category, setCategory] = useState<CommunityCategory | "">("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [keyMoments, setKeyMoments] = useState<string[]>([""]);

  useEffect(() => {
    if (!open) return;
    setDone(false);
    setDoneLabel("");
    setError(null);
    setLoading(false);
    setMeta(null);

    const live = useCanvasStore.getState();
    setTitle(live.projectTitle.trim() || "");
    setDescription("");
    setKeyMoments([""]);
    setCategory("");

    let cancelled = false;
    const fallbackThumb = live.slides[0]?.thumbnail ?? null;
    setPreviewLoading(true);
    setPreviewUrl(fallbackThumb);
    slidesController?.saveCurrent();

    void captureThumbnails()
      .then((thumbnails) => {
        if (!cancelled) {
          setPreviewUrl(
            thumbnails[0] ??
              useCanvasStore.getState().slides[0]?.thumbnail ??
              null,
          );
        }
      })
      .catch((err) => {
        reportError(err, messages.errors.templatePreview);
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });

    if (currentProjectId) {
      void getProjectCommunityMeta(currentProjectId).then((res) => {
        if (cancelled || !res.success) return;
        setMeta(res.meta);
        if (res.meta.category && isCommunityCategory(res.meta.category)) {
          setCategory(res.meta.category);
        }
        if (res.meta.title.trim()) setTitle(res.meta.title);
        if (res.meta.description?.trim()) {
          setDescription(res.meta.description);
        }
        if (res.meta.keyMoments.length > 0) {
          setKeyMoments(res.meta.keyMoments);
        }
      });
    }

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const isRepublish = Boolean(meta?.isPublished);

  const handlePublish = async () => {
    if (status !== "authenticated") {
      onAuthRequired?.();
      return;
    }

    const nextTitle = title.trim();
    const nextDescription = description.trim();
    const nextMoments = keyMoments.map((item) => item.trim()).filter(Boolean);
    if (!nextTitle) {
      setError(t("titleRequired"));
      return;
    }
    if (!category || !isCommunityCategory(category)) {
      setError(t("categoryRequired"));
      return;
    }
    if (!nextDescription) {
      setError(t("descriptionRequired"));
      return;
    }
    if (nextMoments.length === 0) {
      setError(t("keyMomentsRequired"));
      return;
    }

    setLoading(true);
    setError(null);
    slidesController?.saveCurrent();

    try {
      let projectId = currentProjectId;
      if (!projectId) {
        const saved = await persist();
        if (!saved.success || !("projectId" in saved) || !saved.projectId) {
          setError(messages.errors.saveFirst);
          return;
        }
        projectId = saved.projectId;
      }

      const thumbnails = await captureThumbnails();
      const live = useCanvasStore.getState();
      thumbnails.forEach((thumb, index) => {
        const slide = live.slides[index];
        if (slide && thumb) live.updateSlideThumbnail(slide.id, thumb);
      });
      if (thumbnails.length > 0) {
        await saveProjectThumbnails(projectId, thumbnails);
      }

      const res = await publishProjectToCommunity({
        projectId,
        category,
        title: nextTitle,
        description: nextDescription,
        keyMoments: nextMoments,
      });
      if (!res.success) {
        setError("error" in res ? res.error : messages.errors.publishCommunity);
        return;
      }

      if (nextTitle !== live.projectTitle) {
        useCanvasStore.getState().setProjectTitle(nextTitle);
      }

      setDoneLabel(res.republished ? t("republished") : t("submitted"));
      setDone(true);
      signalNotificationsChanged();
      window.dispatchEvent(new CustomEvent("core:community-changed"));
      window.dispatchEvent(new CustomEvent("core:projects-changed"));
      setTimeout(() => onOpenChange(false), 700);
    } catch (err) {
      reportError(err, messages.errors.publishCommunity);
      setError(messages.errors.publishCommunity);
    } finally {
      setLoading(false);
    }
  };

  const handleUnpublish = async () => {
    if (!currentProjectId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await unpublishProject(currentProjectId);
      if (!res.success) {
        setError("error" in res ? res.error : messages.errors.generic);
        return;
      }
      setDoneLabel(t("removedDone"));
      setDone(true);
      signalNotificationsChanged();
      window.dispatchEvent(new CustomEvent("core:community-changed"));
      setTimeout(() => onOpenChange(false), 700);
    } catch (err) {
      reportError(err, messages.errors.generic);
      setError(messages.errors.generic);
    } finally {
      setLoading(false);
    }
  };

  const updatedLabel = formatWhen(meta?.communityUpdatedAt ?? meta?.publishedAt);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-[440px]">
        <DialogHeader className="space-y-1 px-5 pt-5 text-left">
          <DialogTitle className="text-base font-semibold tracking-tight">
            {isRepublish ? t("updateTitle") : t("title")}
          </DialogTitle>
          <p className="text-[13px] text-muted-foreground">
            {t("metaLine", {
              title: title.trim() || projectTitle.trim() || tc("untitled"),
              count: slides.length,
            })}{" "}
            · {currentRatio}
          </p>
          {isRepublish && updatedLabel ? (
            <p className="text-[12px] text-muted-foreground">
              {t("lastUpdate", { when: updatedLabel })}
              {meta?.communityStatus === "PENDING"
                ? ` · ${t("pendingReview")}`
                : ""}
            </p>
          ) : null}
        </DialogHeader>

        {done ? (
          <div className="flex flex-col items-center gap-3 px-5 py-8 text-center">
            <div className="flex size-10 items-center justify-center rounded-md bg-muted">
              <Check className="size-4" />
            </div>
            <p className="text-[13px] font-medium">{doneLabel}</p>
          </div>
        ) : (
          <div className="max-h-[min(72vh,640px)] space-y-3.5 overflow-y-auto px-5 py-4">
            <div className="overflow-hidden rounded-xl bg-muted/40">
              <div className="flex h-36 w-full items-center justify-center">
                {previewLoading && !previewUrl ? (
                  <Loader2 className="size-4 animate-spin text-muted-foreground" />
                ) : previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt={t("firstSlidePreview")}
                    className="max-h-36 max-w-full object-contain"
                  />
                ) : (
                  <p className="px-4 text-center text-[13px] text-muted-foreground">
                    {t("previewUnavailable")}
                  </p>
                )}
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="text-[12px] font-medium text-muted-foreground">
                {t("listingTitle")}
              </span>
              <Input
                value={title}
                disabled={loading}
                placeholder={tc("untitledCarousel")}
                onChange={(e) => setTitle(e.target.value)}
                className={sidebarFieldInput}
              />
            </label>

            <div className="space-y-1.5">
              <span className="text-[12px] font-medium text-muted-foreground">
                {t("category")}
              </span>
              <CommunityCategoryDropdown
                value={category}
                onChange={(next) => {
                  if (next !== "all") setCategory(next as CommunityCategory);
                }}
                includeAll={false}
                fullWidth
                placeholder={t("category")}
              />
            </div>

            <label className="block space-y-1.5">
              <span className="text-[12px] font-medium text-muted-foreground">
                {t("listingDescription")}
              </span>
              <textarea
                value={description}
                disabled={loading}
                rows={3}
                placeholder={t("listingDescriptionPlaceholder")}
                className={cn(sidebarTextarea, "min-h-[88px]")}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>

            <div className="space-y-1.5">
              <span className="text-[12px] font-medium text-muted-foreground">
                {t("keyMoments")}
              </span>
              <p className="text-[11px] text-muted-foreground">
                {t("keyMomentsHint")}
              </p>
              <div className="space-y-1.5">
                {keyMoments.map((moment, index) => (
                  <div key={`moment-${index}`} className="flex gap-1.5">
                    <Input
                      value={moment}
                      disabled={loading}
                      placeholder={t("keyMomentPlaceholder", {
                        n: index + 1,
                      })}
                      onChange={(e) => {
                        const next = [...keyMoments];
                        next[index] = e.target.value;
                        setKeyMoments(next);
                      }}
                      className={sidebarFieldInput}
                    />
                    <button
                      type="button"
                      disabled={loading || keyMoments.length <= 1}
                      aria-label={tc("remove")}
                      onClick={() =>
                        setKeyMoments((prev) =>
                          prev.filter((_, i) => i !== index),
                        )
                      }
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-muted/40 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground disabled:opacity-40"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              {keyMoments.length < 8 ? (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setKeyMoments((prev) => [...prev, ""])}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-[12px] font-normal text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
                >
                  <Plus className="size-3.5" />
                  {t("addKeyMoment")}
                </button>
              ) : null}
            </div>

            <p className="text-[13px] leading-snug text-muted-foreground">
              {isRepublish ? t("republishHint") : t("description")}
            </p>

            {error ? (
              <p className="text-[13px] text-destructive">{error}</p>
            ) : null}

            <div className="flex flex-col gap-2 pt-1">
              <Button
                type="button"
                className="w-full gap-2 rounded-md shadow-none"
                disabled={loading || slides.length === 0}
                onClick={() => void handlePublish()}
              >
                {loading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : isRepublish ? (
                  t("republish")
                ) : (
                  tc("publish")
                )}
              </Button>
              {isRepublish ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full rounded-md border-none bg-muted/40 shadow-none hover:bg-muted/60"
                  disabled={loading}
                  onClick={() => void handleUnpublish()}
                >
                  {t("remove")}
                </Button>
              ) : null}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
