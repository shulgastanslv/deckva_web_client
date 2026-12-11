"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { FlagIcon as Flag } from "@/components/icons/flag";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { MoreIcon as More } from "@/components/icons/more";
import { useLocale, useTranslations } from "next-intl";

import {
  cloneCommunityProject,
  getCommunityPreview,
  listAuthorCommunityProjects,
  listRelatedCommunityProjects,
  type CommunityPreview,
  type CommunityProjectListItem,
} from "@/actions/community";
import { CommunityBookmarkButton } from "@/components/studio/browse/community-bookmark-button";
import { CommunityLikeButton } from "@/components/studio/browse/community-like-button";
import { ReportTemplateDialog } from "@/components/studio/dialogs/report-template-dialog";
import { AdminVerifiedBadge } from "@/components/studio/ui/admin-verified-badge";
import { TopTemplateBadge } from "@/components/studio/ui/top-template-badge";
import { CrownIcon as Crown } from "@/components/icons/crown";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { isTopTemplate } from "@/lib/community/top-template";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useScrollEdgeFade } from "@/hooks/use-scroll-edge-fade";
import { trackEvent } from "@/lib/analytics";
import { StudioBadge } from "@/components/studio/ui/studio-badge";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import { cn } from "@/lib/utils";
import { LinkIcon } from "@/components/icons/link";

function fadeStyle(maskImage: string | undefined) {
  return maskImage
    ? { maskImage, WebkitMaskImage: maskImage }
    : undefined;
}

const ASPECT: Record<string, string> = {
  "4:5": "4 / 5",
  "1:1": "1 / 1",
  "9:16": "9 / 16",
  "16:9": "16 / 9",
  "4:3": "4 / 3",
};

/** Friendly relative date in the active UI locale; falls back to a short absolute date. */
function formatWhen(iso: string | null, locale: string) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  const diffSec = Math.round((date.getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSec);

  try {
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    if (abs < 60) return rtf.format(0, "second");
    if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute");
    if (abs < 86_400) return rtf.format(Math.round(diffSec / 3600), "hour");
    if (abs < 86_400 * 30) return rtf.format(Math.round(diffSec / 86_400), "day");
    if (abs < 86_400 * 365) {
      return rtf.format(Math.round(diffSec / (86_400 * 30)), "month");
    }
  } catch {
    // fall through to absolute
  }

  try {
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return null;
  }
}

function slideAspectFactor(ratio: string) {
  const raw = ASPECT[ratio] ?? "4 / 5";
  const [w, h] = raw.split("/").map((part) => Number(part.trim()));
  if (!Number.isFinite(w) || !Number.isFinite(h) || !h) return 0.8;
  return w / h;
}

function shareUrlFor(projectId: string) {
  if (typeof window === "undefined") return `/view/${projectId}`;
  return `${window.location.origin}/view/${projectId}`;
}

export function CommunityPreviewDialog({
  projectId,
  open,
  onOpenChange,
  onAuthRequired,
  onSelectProject,
}: {
  projectId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAuthRequired?: () => void;
  /** Switch preview to another community template (related). */
  onSelectProject?: (id: string) => void;
}) {
  const t = useTranslations("studio.communityPreview");
  const tb = useTranslations("studio.browse");
  const locale = useLocale();
  const router = useRouter();
  const { status } = useSession();
  const [preview, setPreview] = useState<CommunityPreview | null>(null);
  const [related, setRelated] = useState<CommunityProjectListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [profile, setProfile] = useState(false);
  const [authorProjects, setAuthorProjects] = useState<CommunityProjectListItem[]>([]);
  const shellRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !projectId) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    setPreview(null);
    setRelated([]);
    setIndex(0);
    setCopied(false);
    setReportOpen(false);
    setProfile(false);
    setAuthorProjects([]);

    void getCommunityPreview(projectId)
      .then((res) => {
        if (cancelled) return;
        if (res.success === false) {
          setError(res.error);
          return;
        }
        setPreview(res.preview);
      })
      .catch((err) => {
        if (cancelled) return;
        reportError(err, messages.errors.loadCommunity);
        setError(messages.errors.loadCommunity);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, projectId]);

  useEffect(() => {
    if (!open || !preview) return;

    let cancelled = false;

    void listRelatedCommunityProjects({
      projectId: preview.id,
      category: preview.category,
      title: preview.title,
      slideCount: preview.slideCount,
      aspectRatio: preview.aspectRatio,
      publishedAt: preview.publishedAt ?? preview.communityUpdatedAt,
      take: 10,
    })
      .then((res) => {
        if (cancelled) return;
        if (res.success) setRelated(res.projects);
        else setRelated([]);
      })
      .catch(() => {
        if (!cancelled) setRelated([]);
      });

    return () => {
      cancelled = true;
    };
  }, [open, preview]);

  useEffect(() => {
    if (!open || !preview) return;
    const count = Math.max(preview.slides.length, 1);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        setIndex((current) => (current + 1) % count);
      }
      if (event.key === "ArrowLeft") {
        setIndex((current) => (current - 1 + count) % count);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, preview]);

  const slides = preview?.slides ?? [];
  const count = Math.max(slides.length, 1);
  const current = slides[index] ?? null;
  const aspect = ASPECT[preview?.aspectRatio ?? "4:5"] ?? "4 / 5";
  const slideAr = slideAspectFactor(preview?.aspectRatio ?? "4:5");
  const updatedAt = formatWhen(
    preview?.communityUpdatedAt ?? preview?.publishedAt ?? null,
    locale,
  );

  const go = (next: number) => setIndex((next + count) % count);

  const customize = async () => {
    if (!preview) return;
    if (status !== "authenticated") {
      onAuthRequired?.();
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const res = await cloneCommunityProject(preview.id);
      if (res.success === false) {
        setError(res.error);
        return;
      }
      onOpenChange(false);
      router.push(`/studio/editor?project=${res.projectId}`);
    } catch (err) {
      reportError(err, messages.errors.duplicateProject);
      setError(messages.errors.duplicateProject);
    } finally {
      setBusy(false);
    }
  };

  const editOwn = () => {
    if (!preview) return;
    onOpenChange(false);
    router.push(`/studio/editor?project=${preview.id}`);
  };

  const report = () => {
    if (!preview) return;
    if (status !== "authenticated") {
      onAuthRequired?.();
      return;
    }
    setReportOpen(true);
  };

  const openProfile = () => {
    if (!preview) return;
    setProfile(true);
    setAuthorProjects([]);
    void listAuthorCommunityProjects(preview.authorId).then((res) => {
      if (res.success) setAuthorProjects(res.projects);
    });
  };

  const share = async () => {
    if (!preview) return;
    const url = shareUrlFor(preview.id);
    try {
      await navigator.clipboard.writeText(url);
      trackEvent("share_link_copied", {
        projectId: preview.id,
        source: "community_preview",
      });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      reportError(
        new Error(messages.errors.copyLink),
        messages.errors.copyLink,
      );
    }
  };

  const slidesMeta = preview
    ? t("slidesMeta", {
        count: preview.slideCount,
        ratio: preview.aspectRatio,
      })
    : null;

  const traits = preview?.traits;
  const hasTraits = Boolean(
    traits &&
      (traits.styles.length > 0 ||
        traits.palette.length > 0 ||
        traits.fonts.length > 0 ||
        traits.bestFor.length > 0),
  );
  const hasDescription = Boolean(preview?.description) || hasTraits;
  const { maskImage: shellMask } = useScrollEdgeFade(shellRef, {
    size: 56,
    deps: [preview, related, loading],
  });
  const { maskImage: descriptionMask } = useScrollEdgeFade(descriptionRef, {
    size: 24,
    deps: [preview?.description],
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className="!flex w-[min(1080px,calc(100%-1rem))] max-h-[calc(100dvh-2rem)] max-w-none flex-col gap-0 overflow-hidden p-0 sm:w-[min(1080px,calc(100%-2rem))] sm:max-w-none"
      >
        <DialogTitle className="sr-only">
          {preview?.title ?? t("title")}
        </DialogTitle>

        <div
          ref={shellRef}
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain"
          style={fadeStyle(shellMask)}
        >
        <div className="flex flex-col gap-5 p-4 pt-12 sm:p-5 sm:pt-12 md:grid md:grid-cols-[minmax(0,1fr)_380px] md:items-stretch md:gap-8">
          <div className="flex min-w-0 flex-col gap-3 md:sticky md:top-3">
            <div
              className="relative mx-auto w-[min(100%,calc(min(40dvh,380px)*var(--slide-ar)))] overflow-hidden rounded-2xl bg-muted/30 md:w-[min(100%,calc(min(56dvh,520px)*var(--slide-ar)))]"
              style={{
                aspectRatio: aspect,
                ["--slide-ar" as string]: String(slideAr),
              }}
            >
              {loading ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="size-5 animate-spin text-muted-foreground" />
                </div>
              ) : current ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={current}
                  alt=""
                  className="absolute inset-0 size-full object-contain"
                  draggable={false}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-[13px] text-muted-foreground">
                  {t("previewUnavailable")}
                </div>
              )}
              {preview && isTopTemplate(preview.likeCount) ? (
                <div className="absolute top-2 left-2 z-10">
                  <TopTemplateBadge label={t("topTemplate")} />
                </div>
              ) : null}
              {count > 1 ? (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    aria-label={t("prevSlide")}
                    onClick={() => go(index - 1)}
                    className="absolute top-1/2 left-2 z-10 -translate-y-1/2"
                  >
                    <ChevronLeft className="size-5" />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    aria-label={t("nextSlide")}
                    onClick={() => go(index + 1)}
                    className="absolute top-1/2 right-2 z-10 -translate-y-1/2"
                  >
                    <ChevronRight className="size-5" />
                  </Button>
                </>
              ) : null}
            </div>

            {count > 1 ? (
              <div className="overflow-x-auto overflow-y-hidden">
                <div className="mx-auto flex w-max gap-1.5 p-2">
                  {slides.map((thumb, i) => (
                    <button
                      key={`${preview?.id}-${i}`}
                      type="button"
                      aria-current={i === index ? "true" : undefined}
                      onClick={() => setIndex(i)}
                      className={cn(
                        "relative h-12 w-9 shrink-0 overflow-hidden rounded-md bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring/20 sm:h-14 sm:w-10",
                        i === index
                          ? "ring-2 ring-foreground"
                          : "opacity-50 hover:opacity-100",
                      )}
                    >
                      {thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumb}
                          alt=""
                          className="size-full object-cover"
                          draggable={false}
                        />
                      ) : (
                        <span className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
                          {i + 1}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex h-full min-h-0 min-w-0 flex-col gap-4">
            <div className="min-w-0">
              {preview && isTopTemplate(preview.likeCount) ? (
                <div className="mb-2">
                  <TopTemplateBadge label={t("topTemplate")} />
                </div>
              ) : null}
              <h2 className="text-xl leading-tight font-semibold tracking-tight break-words wrap-anywhere text-foreground sm:text-2xl">
                {preview?.title ?? (loading ? t("loading") : t("template"))}
              </h2>
              {preview?.category || slidesMeta ? (
                <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2">
                  {preview?.category ? (
                    <StudioBadge>{preview.category}</StudioBadge>
                  ) : null}
                  {slidesMeta ? (
                    <p className="text-[13px] text-muted-foreground">{slidesMeta}</p>
                  ) : null}
                </div>
              ) : null}
            </div>

            {preview && profile ? (
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => setProfile(false)}
                  className="self-start rounded-md px-2 py-1 text-[13px] text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                >
                  {t("backToTemplate")}
                </button>
                <div className="flex items-center gap-2.5">
                  <Avatar className="size-10">
                    <AvatarImage src={preview.authorImage ?? undefined} alt="" referrerPolicy="no-referrer" />
                    <AvatarFallback className="text-[12px]">
                      {(preview.authorName ?? "?").slice(0, 1).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="flex min-w-0 items-center gap-1 text-[15px] font-medium text-foreground">
                      <span className="truncate">
                        {preview.authorName ?? tb("creator")}
                      </span>
                      {preview.authorIsAdmin ? (
                        <AdminVerifiedBadge label={t("verifiedAdmin")} />
                      ) : null}
                    </p>
                    <p className="text-[12px] text-muted-foreground">{t("profileTemplates")}</p>
                  </div>
                </div>
                {authorProjects.length === 0 ? (
                  <p className="text-[13px] text-muted-foreground">{t("profileEmpty")}</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {authorProjects.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setProfile(false);
                          onSelectProject?.(item.id);
                        }}
                        className="aspect-[4/5] overflow-hidden rounded-md bg-muted/40"
                      >
                        {item.thumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.thumbnail} alt="" className="size-full object-cover" draggable={false} />
                        ) : (
                          <span className="flex size-full items-center justify-center text-[12px] text-muted-foreground">
                            {item.title.slice(0, 1).toUpperCase()}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {preview && !profile ? (
              <button
                type="button"
                onClick={openProfile}
                className="flex min-w-0 items-center gap-2.5 rounded-md text-left hover:bg-muted/40"
              >
                <Avatar className="size-8">
                  <AvatarImage
                    src={preview.authorImage ?? undefined}
                    alt=""
                    referrerPolicy="no-referrer"
                  />
                  <AvatarFallback className="text-[11px]">
                    {(preview.authorName ?? "?").slice(0, 1).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="flex min-w-0 items-center gap-1 text-[13px] text-foreground">
                    <span className="truncate">
                      {t("viewMoreBy", {
                        name: preview.authorName ?? tb("creator"),
                      })}
                    </span>
                    {preview.authorIsAdmin ? (
                      <AdminVerifiedBadge
                        className="size-3"
                        label={t("verifiedAdmin")}
                      />
                    ) : null}
                  </p>
                  {updatedAt ? (
                    <p className="truncate text-[12px] text-muted-foreground">
                      {tb("updatedWhen", { when: updatedAt })}
                    </p>
                  ) : null}
                </div>
              </button>
            ) : null}

            <p className="text-[12px] leading-relaxed text-muted-foreground">
              {preview?.isOwner ? t("ownerHint") : t("opensCopyHint")}
            </p>

            {hasDescription ? (
              <div
                ref={descriptionRef}
                className="h-full min-h-0 flex-1 overflow-y-auto overscroll-y-auto"
                style={fadeStyle(descriptionMask)}
              >
                <div className="flex flex-col gap-4 pr-1">
                  {preview?.description ? (
                    <p className="text-[13px] leading-relaxed break-words wrap-anywhere text-foreground/90">
                      {preview.description}
                    </p>
                  ) : null}

                  {traits && traits.bestFor.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        {t("bestFor")}
                      </p>
                      <ul className="space-y-1.5">
                        {traits.bestFor.map((item) => (
                          <li
                            key={item}
                            className="flex gap-2 text-[13px] leading-snug text-foreground/90"
                          >
                            <span
                              className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground/70"
                              aria-hidden
                            />
                            <span className="min-w-0">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {traits && traits.styles.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        {t("style")}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {traits.styles.map((tag) => (
                          <StudioBadge key={tag}>{tag}</StudioBadge>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {traits && traits.palette.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        {t("colorPalette")}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {traits.palette.map((hex) => (
                          <span
                            key={hex}
                            title={hex}
                            className="size-6 rounded-full ring-1 ring-border/60"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {traits && traits.fonts.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        {t("fonts")}
                      </p>
                      <p className="text-[13px] leading-snug text-foreground/90">
                        {traits.fonts.join(", ")}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div className="flex items-center gap-2">
              <Button
                type="button"
                disabled={!preview || busy || loading}
                onClick={() => {
                  if (preview?.isOwner) editOwn();
                  else void customize();
                }}
                className="min-w-0 flex-1 overflow-hidden"
              >
                {busy ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : preview && isTopTemplate(preview.likeCount) ? (
                  <Crown
                    className="size-5 text-amber-300"
                    variant="solid"
                    aria-hidden
                  />
                ) : null}
                {preview?.isOwner ? t("editMyTemplate") : t("useThisTemplate")}
              </Button>
              {preview ? (
                <CommunityBookmarkButton
                  projectId={preview.id}
                  bookmarked={preview.bookmarked}
                  onAuthRequired={onAuthRequired}
                  onChange={(bookmarked) =>
                    setPreview((current) =>
                      current ? { ...current, bookmarked } : current,
                    )
                  }
                />
              ) : null}
              {preview ? (
                <CommunityLikeButton
                  projectId={preview.id}
                  liked={preview.liked}
                  count={preview.likeCount}
                  onChange={({ liked, count }) =>
                    setPreview((current) =>
                      current ? { ...current, liked, likeCount: count } : current,
                    )
                  }
                />
              ) : null}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    disabled={!preview || loading}
                    aria-label={t("share")}
                  >
                    <More className="size-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="z-[80] min-w-44">
                  <DropdownMenuItem className="gap-2.5" onClick={() => void share()}>
                    <LinkIcon className="size-5" />
                    {copied ? t("shareCopied") : t("share")}
                  </DropdownMenuItem>
                  <DropdownMenuItem className="gap-2.5" onClick={report}>
                    <Flag className="size-5" />
                    {t("report")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {error ? (
              <p className="text-[13px] text-destructive">{error}</p>
            ) : null}
          </div>
        </div>

        {related.length > 0 ? (
          <div className="@container px-4 pb-5 sm:px-5 sm:pb-6">
            <div className="grid grid-cols-2 gap-2.5 @min-[640px]:grid-cols-5 @min-[640px]:gap-3">
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.title}
                  onClick={() => onSelectProject?.(item.id)}
                  className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring/20"
                >
                  {item.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.thumbnail}
                      alt=""
                      className="size-full object-cover"
                      draggable={false}
                    />
                  ) : (
                    <span className="flex size-full items-center justify-center px-2 text-center text-[11px] text-muted-foreground">
                      {item.title.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        </div>
      </DialogContent>
      <ReportTemplateDialog
        projectId={preview?.id ?? null}
        open={reportOpen}
        onOpenChange={setReportOpen}
      />
    </Dialog>
  );
}
