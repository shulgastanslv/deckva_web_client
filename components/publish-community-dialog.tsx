"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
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
import { suggestListingCopy } from "@/lib/community/listing-copy";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Stepper06 } from "@/components/shadcn-space/stepper/stepper-06";
import { CommunityCategoryDropdown } from "@/components/studio/browse/community-category-dropdown";
import { PreviewModal } from "@/components/canvas/preview-modal";
import { sidebarTextarea } from "@/components/canvas/sidebar/sidebar-ui";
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

type FieldKey = "title" | "category" | "description" | "moments";
type PendingAction = "publish" | "unpublish";
type PublishStep = "description" | "moments" | "review";

const PUBLISH_STEPS: PublishStep[] = ["description", "moments", "review"];

const MAX_MOMENTS = 8;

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

function Field({
  label,
  hint,
  action,
  error,
  children,
}: {
  label: string;
  hint?: string;
  action?: ReactNode;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex min-h-5 items-center justify-between gap-3">
        <span className="text-[12px] font-normal text-muted-foreground">{label}</span>
        {action}
      </div>
      {children}
      {error ? (
        <p className="text-[12px] leading-snug text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-[12px] leading-snug text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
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

  const slides = useCanvasStore((s) => s.slides);

  const [step, setStep] = useState<PublishStep>("description");
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [done, setDone] = useState(false);
  const [doneLabel, setDoneLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [invalid, setInvalid] = useState<FieldKey | null>(null);
  const [meta, setMeta] = useState<CommunityProjectMeta | null>(null);
  const [category, setCategory] = useState<CommunityCategory | "">("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [keyMoments, setKeyMoments] = useState<string[]>([""]);

  const touched = useRef({
    title: false,
    description: false,
    moments: false,
    category: false,
  });
  const momentRefs = useRef<Array<HTMLInputElement | null>>([]);
  const focusMoment = useRef<number | null>(null);

  const loading = pending !== null;
  const previewSlideId = slides[0]?.id ?? 0;

  useEffect(() => {
    if (focusMoment.current == null) return;
    const index = focusMoment.current;
    focusMoment.current = null;
    momentRefs.current[index]?.focus();
  }, [keyMoments.length]);

  useEffect(() => {
    if (!open) {
      setStep("description");
      return;
    }
    setDone(false);
    setDoneLabel("");
    setError(null);
    setInvalid(null);
    setPending(null);
    setMeta(null);
    setStep("description");
    touched.current = {
      title: false,
      description: false,
      moments: false,
      category: false,
    };

    const live = useCanvasStore.getState();
    const liveTitle = live.projectTitle.trim() || "";
    const suggested = suggestListingCopy({
      title: liveTitle,
      slides: live.slides,
    });
    setTitle(liveTitle);
    setDescription(suggested.description);
    setKeyMoments(suggested.keyMoments.length > 0 ? suggested.keyMoments : [""]);
    setCategory("");
    slidesController?.saveCurrent();

    let cancelled = false;
    if (currentProjectId) {
      void getProjectCommunityMeta(currentProjectId).then((res) => {
        if (cancelled || !res.success) return;
        setMeta(res.meta);
        if (
          !touched.current.category &&
          res.meta.category &&
          isCommunityCategory(res.meta.category)
        ) {
          setCategory(res.meta.category);
        }
        if (!touched.current.title && res.meta.title.trim()) {
          setTitle(res.meta.title);
        }
        if (!touched.current.description && res.meta.description?.trim()) {
          setDescription(res.meta.description);
        }
        if (!touched.current.moments && res.meta.keyMoments.length > 0) {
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
  const updatedLabel = formatWhen(meta?.communityUpdatedAt ?? meta?.publishedAt);

  const touch = (field: FieldKey) => {
    if (field === "title") touched.current.title = true;
    if (field === "description") touched.current.description = true;
    if (field === "moments") touched.current.moments = true;
    if (field === "category") touched.current.category = true;
    setInvalid((current) => (current === field ? null : current));
    setError((current) => (invalid === field || invalid === null ? null : current));
  };

  const fillFromSlides = () => {
    const live = useCanvasStore.getState();
    const suggested = suggestListingCopy({
      title: title.trim() || live.projectTitle,
      slides: live.slides,
    });
    touched.current.description = true;
    touched.current.moments = true;
    if (suggested.description) setDescription(suggested.description);
    setKeyMoments(suggested.keyMoments.length > 0 ? suggested.keyMoments : [""]);
    setInvalid(null);
    setError(null);
  };

  const listingDraft = () => ({
    title: title.trim(),
    description: description.trim(),
    keyMoments: keyMoments.map((item) => item.trim()).filter(Boolean),
    category,
  });

  const validateDescription = () => {
    const draft = listingDraft();
    if (!draft.title) {
      setInvalid("title");
      setError(t("titleRequired"));
      return false;
    }
    if (!draft.category || !isCommunityCategory(draft.category)) {
      setInvalid("category");
      setError(t("categoryRequired"));
      return false;
    }
    if (!draft.description) {
      setInvalid("description");
      setError(t("descriptionRequired"));
      return false;
    }
    setInvalid(null);
    setError(null);
    return true;
  };

  const validateMoments = () => {
    if (listingDraft().keyMoments.length === 0) {
      setInvalid("moments");
      setError(t("keyMomentsRequired"));
      return false;
    }
    setInvalid(null);
    setError(null);
    return true;
  };

  const validate = () => {
    const draft = listingDraft();
    if (!draft.title) {
      setStep("description");
      setInvalid("title");
      setError(t("titleRequired"));
      return null;
    }
    if (!draft.category || !isCommunityCategory(draft.category)) {
      setStep("description");
      setInvalid("category");
      setError(t("categoryRequired"));
      return null;
    }
    if (!draft.description) {
      setStep("description");
      setInvalid("description");
      setError(t("descriptionRequired"));
      return null;
    }
    if (draft.keyMoments.length === 0) {
      setStep("moments");
      setInvalid("moments");
      setError(t("keyMomentsRequired"));
      return null;
    }
    setInvalid(null);
    setError(null);
    return {
      title: draft.title,
      description: draft.description,
      keyMoments: draft.keyMoments,
      category: draft.category,
    };
  };

  const goNext = () => {
    if (step === "description") {
      if (!validateDescription()) return;
      setStep("moments");
      return;
    }
    if (step === "moments") {
      if (status !== "authenticated") {
        onAuthRequired?.();
        return;
      }
      if (!validateMoments()) return;
      slidesController?.saveCurrent();
      setStep("review");
    }
  };

  const handlePublish = async () => {
    if (status !== "authenticated") {
      onAuthRequired?.();
      return;
    }

    const payload = validate();
    if (!payload) return;

    setPending("publish");
    setError(null);
    slidesController?.saveCurrent();

    try {
      let projectId = currentProjectId;
      if (!projectId) {
        const saved = await persist();
        if (!saved.success || !("projectId" in saved) || !saved.projectId) {
          setError(messages.errors.saveFirst);
          setStep("description");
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
        category: payload.category,
        title: payload.title,
        description: payload.description,
        keyMoments: payload.keyMoments,
      });
      if (!res.success) {
        setError("error" in res ? res.error : messages.errors.publishCommunity);
        setStep("moments");
        return;
      }

      if (payload.title !== live.projectTitle) {
        useCanvasStore.getState().setProjectTitle(payload.title);
      }

      setStep("description");
      setDoneLabel(res.republished ? t("republished") : t("submitted"));
      setDone(true);
      signalNotificationsChanged();
      window.dispatchEvent(new CustomEvent("core:community-changed"));
      window.dispatchEvent(new CustomEvent("core:projects-changed"));
      setTimeout(() => onOpenChange(false), 900);
    } catch (err) {
      reportError(err, messages.errors.publishCommunity);
      setError(messages.errors.publishCommunity);
      setStep("description");
    } finally {
      setPending(null);
    }
  };

  const handleUnpublish = async () => {
    if (!currentProjectId) return;
    setPending("unpublish");
    setError(null);
    setInvalid(null);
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
      setTimeout(() => onOpenChange(false), 900);
    } catch (err) {
      reportError(err, messages.errors.generic);
      setError(messages.errors.generic);
    } finally {
      setPending(null);
    }
  };

  const fieldError = (field: FieldKey) => (invalid === field ? error : null);
  const stepIndex = PUBLISH_STEPS.indexOf(step);
  const stepLabel = (id: PublishStep) =>
    id === "description"
      ? t("stepDescription")
      : id === "moments"
        ? t("stepMoments")
        : t("stepReview");

  return (
    <>
      <Dialog
        open={open && step !== "review"}
        onOpenChange={(next) => {
          if (!next && loading) return;
          if (!next) setStep("description");
          onOpenChange(next);
        }}
      >
        <DialogContent className="flex max-h-[min(100dvh-2rem,720px)] w-[min(440px,calc(100%-2rem))] max-w-none flex-col gap-0 overflow-hidden p-0 sm:max-w-none">
          <DialogHeader className="shrink-0 space-y-2 px-5 pt-5 pr-14 text-left">
            <DialogTitle className="text-base font-semibold tracking-tight">
              {isRepublish ? t("updateTitle") : t("title")}
            </DialogTitle>
            <Stepper06
              steps={PUBLISH_STEPS.map((id) => stepLabel(id))}
              step={stepIndex}
              disabled={loading}
              label={isRepublish ? t("updateTitle") : t("title")}
              errors={[
                invalid === "title" ||
                  invalid === "category" ||
                  invalid === "description",
                invalid === "moments",
                false,
              ]}
              onStepSelect={(index) => {
                const next = PUBLISH_STEPS[index];
                if (next && next !== "review") setStep(next);
              }}
            />
            {isRepublish && updatedLabel ? (
              <p className="text-[12px] text-muted-foreground">
                {t("lastUpdate", { when: updatedLabel })}
              </p>
            ) : null}
          </DialogHeader>

          {done ? (
            <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
              <div className="flex size-10 items-center justify-center rounded-md bg-muted/40">
                <Check className="size-5" />
              </div>
              <p className="text-[13px] text-foreground">{doneLabel}</p>
            </div>
          ) : (
            <>
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
                {step === "description" ? (
                <>
                <Field label={t("listingTitle")} error={fieldError("title")}>
                  <Input
                    value={title}
                    disabled={loading}
                    autoFocus
                    aria-invalid={invalid === "title"}
                    placeholder={tc("untitledCarousel")}
                    onChange={(e) => {
                      touch("title");
                      setTitle(e.target.value);
                    }}
                  />
                </Field>

                <Field label={t("category")} error={fieldError("category")}>
                  <CommunityCategoryDropdown
                    value={category}
                    onChange={(next) => {
                      if (next === "all") return;
                      touch("category");
                      setCategory(next as CommunityCategory);
                    }}
                    includeAll={false}
                    fullWidth
                    placeholder={t("categoryPlaceholder")}
                  />
                </Field>

                <Field
                  label={t("listingDescription")}
                  error={fieldError("description")}
                >
                  <textarea
                    value={description}
                    disabled={loading}
                    rows={4}
                    aria-invalid={invalid === "description"}
                    placeholder={t("listingDescriptionPlaceholder")}
                    className={cn(
                      sidebarTextarea,
                      "min-h-[104px] aria-invalid:ring-2 aria-invalid:ring-destructive/30",
                    )}
                    onChange={(e) => {
                      touch("description");
                      setDescription(e.target.value);
                    }}
                  />
                </Field>
                </>
                ) : (
                <Field
                  label={t("keyMoments")}
                  error={fieldError("moments")}
                  action={
                    <button
                      type="button"
                      disabled={loading}
                      onClick={fillFromSlides}
                      className="text-[13px] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                    >
                      {t("fillFromSlides")}
                    </button>
                  }
                >
                  <div className="space-y-1.5">
                    {keyMoments.map((moment, index) => (
                      <div key={`moment-${index}`} className="flex gap-1.5">
                        <Input
                          ref={(node) => {
                            momentRefs.current[index] = node;
                          }}
                          value={moment}
                          disabled={loading}
                          aria-invalid={invalid === "moments"}
                          placeholder={t("keyMomentPlaceholder", {
                            n: index + 1,
                          })}
                          onChange={(e) => {
                            touch("moments");
                            const next = [...keyMoments];
                            next[index] = e.target.value;
                            setKeyMoments(next);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              if (index < keyMoments.length - 1) {
                                momentRefs.current[index + 1]?.focus();
                                return;
                              }
                              if (
                                keyMoments.length >= MAX_MOMENTS ||
                                !moment.trim()
                              ) {
                                return;
                              }
                              focusMoment.current = keyMoments.length;
                              setKeyMoments((prev) => [...prev, ""]);
                              return;
                            }
                            if (
                              e.key === "Backspace" &&
                              moment === "" &&
                              keyMoments.length > 1
                            ) {
                              e.preventDefault();
                              focusMoment.current = Math.max(0, index - 1);
                              touch("moments");
                              setKeyMoments((prev) =>
                                prev.filter((_, i) => i !== index),
                              );
                            }
                          }}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon"
                          disabled={loading || keyMoments.length <= 1}
                          aria-label={tc("remove")}
                          onClick={() => {
                            focusMoment.current = Math.max(0, index - 1);
                            touch("moments");
                            setKeyMoments((prev) =>
                              prev.filter((_, i) => i !== index),
                            );
                          }}
                        >
                          <X />
                        </Button>
                      </div>
                    ))}
                  </div>
                  {keyMoments.length < MAX_MOMENTS ? (
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={loading}
                      className="px-2.5 text-muted-foreground"
                      onClick={() => {
                        focusMoment.current = keyMoments.length;
                        setKeyMoments((prev) => [...prev, ""]);
                      }}
                    >
                      <Plus />
                      {t("addKeyMoment")}
                    </Button>
                  ) : null}
                </Field>
                )}
              </div>

              <div className="flex shrink-0 flex-col gap-2 border-t border-border/50 px-5 py-3.5">
                {error && !invalid ? (
                  <p className="text-[13px] text-destructive">{error}</p>
                ) : null}
                <div className="flex flex-wrap items-center gap-2">
                  {isRepublish ? (
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={loading}
                      onClick={() => void handleUnpublish()}
                    >
                      {pending === "unpublish" ? (
                        <Loader2 className="animate-spin" />
                      ) : null}
                      {t("remove")}
                    </Button>
                  ) : null}
                  <div className="ml-auto flex gap-2">
                    {step === "moments" ? (
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={loading}
                        onClick={() => setStep("description")}
                      >
                        {tc("back")}
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={loading}
                        onClick={() => onOpenChange(false)}
                      >
                        {tc("cancel")}
                      </Button>
                    )}
                    <Button
                      type="button"
                      disabled={loading || slides.length === 0}
                      onClick={goNext}
                    >
                      {tc("next")}
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <PreviewModal
        open={open && step === "review"}
        initialSlideId={previewSlideId}
        className="z-[70]"
        stepLabel={`3. ${t("stepReview")}`}
        onClose={() => {
          if (pending === "publish") return;
          setStep("moments");
        }}
        confirm={{
          cancelLabel: tc("back"),
          confirmLabel: isRepublish ? t("republish") : t("submitReview"),
          confirming: pending === "publish",
          disabled: slides.length === 0,
          onConfirm: () => void handlePublish(),
        }}
      />
    </>
  );
}
