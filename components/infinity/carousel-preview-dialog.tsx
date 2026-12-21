"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { HeartIcon as Heart } from "@/components/icons/heart";
import { MessageCircleIcon as MessageCircle } from "@/components/icons/message-circle";
import { ShareNodesIcon as ShareNodes } from "@/components/icons/share-nodes";
import {
  InstagramIcon,
  ThreadsIcon,
} from "@/components/landing/brand-icons";
import { PhoneFrame } from "@/components/studio/ui/phone-frame";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useInfinityManager } from "@/context/infinity-canvas";
import { beginCanvasCapture } from "@/lib/infinity/manager/capture";
import { listCarouselSlideObjects } from "@/lib/studio/carousel-groups";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

type PreviewSurface =
  | "clean"
  | "instagram"
  | "tiktok"
  | "linkedin"
  | "threads"
  | "x";

type PreviewSlide = {
  id: string;
  src: string;
};

const SURFACES: PreviewSurface[] = [
  "clean",
  "instagram",
  "tiktok",
  "linkedin",
  "threads",
  "x",
];

function surfaceLabel(
  surface: PreviewSurface,
  t: ReturnType<typeof useTranslations>,
) {
  if (surface === "clean") return t("clean");
  if (surface === "instagram") return "Instagram";
  if (surface === "tiktok") return "TikTok";
  if (surface === "linkedin") return "LinkedIn";
  if (surface === "threads") return "Threads";
  return "X";
}

function SlideImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      draggable={false}
      className={cn("select-none object-contain", className)}
    />
  );
}

function Avatar({ name }: { name: string }) {
  const letter = name.trim().slice(0, 1).toUpperCase() || "D";
  return (
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-normal text-foreground">
      {letter}
    </span>
  );
}

export function CarouselPreviewDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("infinity.phonePreview");
  const tHeader = useTranslations("infinity.header");
  const tViewer = useTranslations("studio.workViewer");
  const manager = useInfinityManager();
  const canvasTitle = useInfinityStore((s) => s.canvasTitle);
  const { data: session } = useSession();
  const [surface, setSurface] = useState<PreviewSurface>("clean");
  const [slides, setSlides] = useState<PreviewSlide[]>([]);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);

  const author = session?.user?.name?.trim() || "Deckva";
  const title = canvasTitle.trim() || tHeader("untitled");
  const current = slides[Math.min(index, Math.max(slides.length - 1, 0))];

  useEffect(() => {
    if (!open) {
      setBusy(false);
      return;
    }
    setSurface("clean");
    setIndex(0);
    if (!manager) {
      setSlides([]);
      return;
    }
    let cancelled = false;
    setBusy(true);
    const frame = window.requestAnimationFrame(() => {
      const release = beginCanvasCapture(manager);
      const objects = listCarouselSlideObjects(manager);
      const next: PreviewSlide[] = [];
      try {
        for (const [slideIndex, obj] of objects.entries()) {
          const src = manager.captureObjectDataUrl(obj, "png");
          if (!src) continue;
          next.push({
            id: manager.ensureObjectId(obj) || `slide-${slideIndex}`,
            src,
          });
        }
      } finally {
        release();
      }
      if (!cancelled) {
        setSlides(next);
        setBusy(false);
      }
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, [open, manager]);

  useEffect(() => {
    if (!open || slides.length < 2) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        setIndex((prev) => (prev - 1 + slides.length) % slides.length);
      }
      if (event.key === "ArrowRight") {
        setIndex((prev) => (prev + 1) % slides.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, slides.length]);

  const go = (delta: number) => {
    if (slides.length < 2) return;
    setIndex((prev) => (prev + delta + slides.length) % slides.length);
  };

  const caption = useMemo(() => {
    if (surface === "tiktok") return t("previewingTikTok");
    if (surface === "linkedin") return t("previewingLinkedIn");
    if (surface === "threads") return t("previewingThreads");
    if (surface === "x") return t("previewingX");
    if (surface === "instagram") return t("previewingInstagram");
    return t("previewingClean");
  }, [surface, t]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(92dvh,52rem)] w-full max-w-[min(100%-1.5rem,56rem)] flex-col gap-4 overflow-hidden p-5 sm:max-w-[min(100%-2rem,56rem)]">
        <div className="pr-10">
          <DialogTitle className="text-[15px] font-normal tracking-tight">
            {tHeader("previewCarousel")}
          </DialogTitle>
          <DialogDescription className="mt-1 text-[13px] text-muted-foreground">
            {caption}
          </DialogDescription>
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={surface}
            onValueChange={(value) => setSurface(value as PreviewSurface)}
          >
            <SelectTrigger className="w-[11.5rem]" aria-label={tHeader("preview")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1.5">
              {SURFACES.map((id) => (
                <SelectItem
                  key={id}
                  value={id}
                  className="rounded-md py-2.5 pl-3.5 pr-10 text-[13px] font-normal focus:bg-muted/50"
                >
                  {surfaceLabel(id, t)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {slides.length > 1 ? (
            <p className="ml-auto text-[12px] font-normal text-muted-foreground">
              {tViewer("slideOf", { current: index + 1, total: slides.length })}
            </p>
          ) : null}
        </div>

        <div className="relative flex min-h-[22rem] flex-1 items-center justify-center overflow-hidden rounded-2xl bg-muted/50 px-10 py-6">
          {slides.length > 1 ? (
            <>
              <button
                type="button"
                aria-label={tViewer("previousSlide")}
                onClick={() => go(-1)}
                className="absolute top-1/2 left-2 z-10 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-background/80 text-foreground"
              >
                <ChevronLeft className="size-5 stroke-[1.5]" />
              </button>
              <button
                type="button"
                aria-label={tViewer("nextSlide")}
                onClick={() => go(1)}
                className="absolute top-1/2 right-2 z-10 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-background/80 text-foreground"
              >
                <ChevronRight className="size-5 stroke-[1.5]" />
              </button>
            </>
          ) : null}

          {busy ? (
            <p className="text-[13px] text-muted-foreground">{t("preparing")}</p>
          ) : !current ? (
            <p className="text-[13px] text-muted-foreground">{t("emptySlide")}</p>
          ) : surface === "clean" ? (
            <div className="flex h-full w-full max-w-md flex-col items-center justify-center gap-3">
              <h2 className="w-full truncate text-center text-[20px] font-semibold tracking-tight text-foreground">
                {title}
              </h2>
              <SlideImage
                src={current.src}
                alt={title}
                className="max-h-[28rem] w-full rounded-md bg-transparent"
              />
            </div>
          ) : surface === "linkedin" ? (
            <LinkedInPreview
              src={current.src}
              title={title}
              author={author}
              like={t("like")}
              comment={t("comment")}
              repost={t("repost")}
              send={t("send")}
              bio={t("demoBio")}
            />
          ) : (
            <PhoneFrame size="md" className="h-[min(34rem,62dvh)] w-auto">
              {surface === "tiktok" ? (
                <TikTokPreview
                  src={current.src}
                  author={author}
                  title={title}
                  forYou={t("forYou")}
                  following={t("following")}
                  like={t("like")}
                  comment={t("comment")}
                  share={t("share")}
                />
              ) : surface === "x" ? (
                <XPreview
                  src={current.src}
                  author={author}
                  title={title}
                  like={t("like")}
                  comment={t("comment")}
                  repost={t("repost")}
                />
              ) : surface === "threads" ? (
                <ThreadsPreview
                  src={current.src}
                  author={author}
                  title={title}
                  like={t("like")}
                  comment={t("comment")}
                  repost={t("repost")}
                  share={t("share")}
                />
              ) : (
                <InstagramPreview
                  src={current.src}
                  author={author}
                  title={title}
                  like={t("like")}
                  comment={t("comment")}
                  share={t("share")}
                />
              )}
            </PhoneFrame>
          )}
        </div>

        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            {t("close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function InstagramPreview({
  src,
  author,
  title,
  like,
  comment,
  share,
}: {
  src: string;
  author: string;
  title: string;
  like: string;
  comment: string;
  share: string;
}) {
  return (
    <div className="flex h-full flex-col bg-background text-foreground">
      <div className="flex items-center gap-2 px-3 pt-10 pb-2">
        <Avatar name={author} />
        <p className="min-w-0 truncate text-[12px] font-normal">{author}</p>
        <InstagramIcon className="ml-auto size-4 text-foreground" />
      </div>
      <div className="flex min-h-0 flex-1 items-center bg-muted">
        <SlideImage src={src} alt={title} className="h-full w-full object-cover" />
      </div>
      <div className="flex items-center gap-3 px-3 py-2 text-foreground">
        <Heart className="size-5 stroke-[1.5]" aria-label={like} />
        <MessageCircle className="size-5 stroke-[1.5]" aria-label={comment} />
        <ShareNodes className="size-5 stroke-[1.5]" aria-label={share} />
      </div>
      <p className="line-clamp-2 px-3 pb-4 text-[12px] font-normal">{title}</p>
    </div>
  );
}

function TikTokPreview({
  src,
  author,
  title,
  forYou,
  following,
  like,
  comment,
  share,
}: {
  src: string;
  author: string;
  title: string;
  forYou: string;
  following: string;
  like: string;
  comment: string;
  share: string;
}) {
  return (
    <div className="relative h-full bg-black text-white">
      <div className="absolute top-10 right-0 left-0 z-10 flex justify-center gap-4 text-[12px] font-normal">
        <span className="text-white/60">{following}</span>
        <span>{forYou}</span>
      </div>
      <SlideImage src={src} alt={title} className="h-full w-full object-cover" />
      <div className="absolute right-2 bottom-24 flex flex-col items-center gap-3 text-white">
        <Heart className="size-5 stroke-[1.5]" aria-label={like} />
        <MessageCircle className="size-5 stroke-[1.5]" aria-label={comment} />
        <ShareNodes className="size-5 stroke-[1.5]" aria-label={share} />
      </div>
      <div className="absolute right-10 bottom-8 left-3">
        <p className="text-[12px] font-normal">{author}</p>
        <p className="mt-1 line-clamp-2 text-[12px] font-normal text-white/80">
          {title}
        </p>
      </div>
    </div>
  );
}

function ThreadsPreview({
  src,
  author,
  title,
  like,
  comment,
  repost,
  share,
}: {
  src: string;
  author: string;
  title: string;
  like: string;
  comment: string;
  repost: string;
  share: string;
}) {
  return (
    <div className="flex h-full flex-col bg-background px-3 pt-10 pb-4 text-foreground">
      <div className="mb-3 flex items-center gap-2">
        <ThreadsIcon className="size-4" />
        <span className="text-[12px] font-normal">Threads</span>
      </div>
      <div className="flex gap-2">
        <Avatar name={author} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] font-normal">{author}</p>
          <p className="mt-1 text-[12px] font-normal">{title}</p>
          <div className="mt-2 overflow-hidden rounded-md bg-muted">
            <SlideImage src={src} alt={title} className="w-full" />
          </div>
          <div className="mt-2 flex items-center gap-3">
            <Heart className="size-4 stroke-[1.5]" aria-label={like} />
            <MessageCircle className="size-4 stroke-[1.5]" aria-label={comment} />
            <span className="text-[11px] text-muted-foreground">{repost}</span>
            <ShareNodes className="size-4 stroke-[1.5]" aria-label={share} />
          </div>
        </div>
      </div>
    </div>
  );
}

function XPreview({
  src,
  author,
  title,
  like,
  comment,
  repost,
}: {
  src: string;
  author: string;
  title: string;
  like: string;
  comment: string;
  repost: string;
}) {
  return (
    <div className="flex h-full flex-col bg-background px-3 pt-10 pb-4 text-foreground">
      <p className="mb-3 text-center text-[13px] font-normal">X</p>
      <div className="flex gap-2">
        <Avatar name={author} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] font-normal">{author}</p>
          <p className="mt-1 text-[12px] font-normal">{title}</p>
          <div className="mt-2 overflow-hidden rounded-md bg-muted">
            <SlideImage src={src} alt={title} className="w-full" />
          </div>
          <div className="mt-2 flex items-center justify-between text-muted-foreground">
            <MessageCircle className="size-4 stroke-[1.5]" aria-label={comment} />
            <span className="text-[11px]">{repost}</span>
            <Heart className="size-4 stroke-[1.5]" aria-label={like} />
          </div>
        </div>
      </div>
    </div>
  );
}

function LinkedInPreview({
  src,
  title,
  author,
  like,
  comment,
  repost,
  send,
  bio,
}: {
  src: string;
  title: string;
  author: string;
  like: string;
  comment: string;
  repost: string;
  send: string;
  bio: string;
}) {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-md bg-background text-foreground">
      <div className="flex items-center gap-2 px-3 py-3">
        <Avatar name={author} />
        <div className="min-w-0">
          <p className="truncate text-[13px] font-normal">{author}</p>
          <p className="truncate text-[12px] text-muted-foreground">{bio}</p>
        </div>
      </div>
      <p className="px-3 pb-2 text-[13px] font-normal">{title}</p>
      <div className="bg-muted">
        <SlideImage src={src} alt={title} className="max-h-[22rem] w-full" />
      </div>
      <div className="flex items-center justify-between px-3 py-2 text-[12px] font-normal text-muted-foreground">
        <span>{like}</span>
        <span>{comment}</span>
        <span>{repost}</span>
        <span>{send}</span>
      </div>
    </div>
  );
}
