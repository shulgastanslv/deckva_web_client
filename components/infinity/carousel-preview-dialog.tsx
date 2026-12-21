"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { SiX } from "react-icons/si";

import { BookmarkIcon as Bookmark } from "@/components/icons/bookmark";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { HeartIcon as Heart } from "@/components/icons/heart";
import { MessageCircleIcon as MessageCircle } from "@/components/icons/message-circle";
import { MusicIcon as Music } from "@/components/icons/music";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { RepeatIcon as Repeat } from "@/components/icons/repeat";
import { SearchIcon as Search } from "@/components/icons/search";
import { SendIcon as Send } from "@/components/icons/send";
import { ShareNodesIcon as ShareNodes } from "@/components/icons/share-nodes";
import { XIcon as X } from "@/components/icons/x";
import { InstagramIcon, ThreadsIcon } from "@/components/landing/brand-icons";
import { PhoneFrame } from "@/components/studio/ui/phone-frame";
import { Button } from "@/components/ui/button";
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
      className={cn("select-none object-cover", className)}
    />
  );
}

function Avatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const letter = name.trim().slice(0, 1).toUpperCase() || "D";
  return (
    <span
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-[12px] font-normal text-foreground",
        className,
      )}
    >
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
  const tc = useTranslations("common");
  const manager = useInfinityManager();
  const canvasTitle = useInfinityStore((s) => s.canvasTitle);
  const { data: session } = useSession();
  const [surface, setSurface] = useState<PreviewSurface>("clean");
  const [slides, setSlides] = useState<PreviewSlide[]>([]);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);

  const author = session?.user?.name?.trim() || "Deckva";
  const handle = author.replace(/\s+/g, "").toLowerCase() || "deckva";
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
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
      if (slides.length < 2) return;
      if (event.key === "ArrowLeft") {
        setIndex((prev) => (prev - 1 + slides.length) % slides.length);
      }
      if (event.key === "ArrowRight") {
        setIndex((prev) => (prev + 1) % slides.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange, slides.length]);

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

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background text-foreground">
      <div className="flex items-center gap-2 px-3 py-2 sm:px-4">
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
        <p className="hidden min-w-0 truncate text-[13px] font-normal text-muted-foreground sm:block">
          {caption}
        </p>
        {slides.length > 1 ? (
          <p className="ml-auto text-[12px] font-normal text-muted-foreground">
            {tViewer("slideOf", { current: index + 1, total: slides.length })}
          </p>
        ) : (
          <span className="ml-auto" />
        )}
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={tc("close")}
          onClick={() => onOpenChange(false)}
        >
          <X className="size-5 stroke-[1.5]" />
        </Button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-12 py-4">
        {slides.length > 1 ? (
          <>
            <button
              type="button"
              aria-label={tViewer("previousSlide")}
              onClick={() => go(-1)}
              className="absolute top-1/2 left-3 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md bg-muted/50 text-foreground hover:bg-muted/70"
            >
              <ChevronLeft className="size-5 stroke-[1.5]" />
            </button>
            <button
              type="button"
              aria-label={tViewer("nextSlide")}
              onClick={() => go(1)}
              className="absolute top-1/2 right-3 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md bg-muted/50 text-foreground hover:bg-muted/70"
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
          <div className="flex h-full w-full max-w-lg flex-col items-center justify-center gap-4">
            <h2 className="w-full truncate text-center text-[20px] font-semibold tracking-tight">
              {title}
            </h2>
            <div className="flex min-h-0 w-full flex-1 items-center justify-center rounded-2xl bg-muted/50 px-6 py-6">
              <SlideImage
                src={current.src}
                alt={title}
                className="max-h-full max-w-full rounded-md object-contain"
              />
            </div>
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
          <PhoneFrame size="md" className="h-[min(46rem,86dvh)] w-auto">
            {surface === "tiktok" ? (
              <TikTokPreview
                src={current.src}
                author={author}
                handle={handle}
                title={title}
                forYou={t("forYou")}
                following={t("following")}
                search={t("search")}
                like={t("like")}
                comment={t("comment")}
                save={t("save")}
                share={t("share")}
                sound={t("originalSound")}
                slideOf={tViewer("slideOf", {
                  current: index + 1,
                  total: Math.max(slides.length, 1),
                })}
              />
            ) : surface === "x" ? (
              <XPreview
                src={current.src}
                author={author}
                handle={handle}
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
                handle={handle}
                title={title}
                like={t("like")}
                comment={t("comment")}
                share={t("share")}
                save={t("save")}
                slideOf={tViewer("slideOf", {
                  current: index + 1,
                  total: Math.max(slides.length, 1),
                })}
              />
            )}
          </PhoneFrame>
        )}
      </div>
    </div>
  );
}

function InstagramPreview({
  src,
  author,
  handle,
  title,
  like,
  comment,
  share,
  save,
  slideOf,
}: {
  src: string;
  author: string;
  handle: string;
  title: string;
  like: string;
  comment: string;
  share: string;
  save: string;
  slideOf: string;
}) {
  return (
    <div className="flex h-full flex-col bg-background text-foreground">
      <div className="flex items-center justify-between px-3 pt-11 pb-2">
        <InstagramIcon className="size-5" />
        <span className="text-[13px] font-normal">{handle}</span>
        <span className="size-5" />
      </div>
      <div className="flex items-center gap-2 px-3 py-2">
        <span className="rounded-full bg-[conic-gradient(#f9ce34,#ee2a7b,#6228d7)] p-[2px]">
          <Avatar name={author} className="size-7 bg-background" />
        </span>
        <p className="min-w-0 truncate text-[13px] font-normal">{handle}</p>
      </div>
      <div className="relative min-h-0 flex-1 bg-muted">
        <SlideImage src={src} alt={title} className="h-full w-full" />
        <span className="absolute top-2 right-2 rounded-md bg-black/55 px-1.5 py-0.5 text-[11px] font-normal text-white">
          {slideOf}
        </span>
      </div>
      <div className="flex items-center gap-3 px-3 pt-2.5">
        <Heart className="size-6 stroke-[1.5]" aria-label={like} />
        <MessageCircle className="size-6 stroke-[1.5]" aria-label={comment} />
        <Send className="size-6 stroke-[1.5]" aria-label={share} />
        <Bookmark className="ml-auto size-6 stroke-[1.5]" aria-label={save} />
      </div>
      <p className="px-3 pt-2 text-[13px] font-normal">
        <span className="mr-1">{handle}</span>
        {title}
      </p>
      <p className="px-3 pt-1 pb-5 text-[12px] font-normal text-muted-foreground">
        {comment}
      </p>
    </div>
  );
}

function TikTokPreview({
  src,
  author,
  handle,
  title,
  forYou,
  following,
  search,
  like,
  comment,
  save,
  share,
  sound,
  slideOf,
}: {
  src: string;
  author: string;
  handle: string;
  title: string;
  forYou: string;
  following: string;
  search: string;
  like: string;
  comment: string;
  save: string;
  share: string;
  sound: string;
  slideOf: string;
}) {
  return (
    <div className="relative flex h-full flex-col bg-black text-white">
      <div className="absolute top-11 right-0 left-0 z-10 flex items-center justify-center gap-4 text-[15px] font-normal">
        <span className="text-white/55">{following}</span>
        <span className="border-b-2 border-white pb-0.5">{forYou}</span>
        <Search className="absolute right-3 size-5 stroke-[1.5]" aria-label={search} />
      </div>
      <div className="relative mt-16 mb-[7.5rem] min-h-0 flex-1 bg-black">
        <SlideImage src={src} alt={title} className="h-full w-full object-contain" />
        <span className="absolute top-2 right-2 rounded-md bg-black/45 px-1.5 py-0.5 text-[11px]">
          {slideOf}
        </span>
      </div>
      <div className="absolute right-2 bottom-36 flex flex-col items-center gap-4">
        <span className="relative">
          <Avatar name={author} className="size-10 bg-white/15 text-white" />
          <span className="absolute -bottom-1 left-1/2 inline-flex size-4 -translate-x-1/2 items-center justify-center rounded-full bg-[#fe2c55] text-white">
            <Plus className="size-3 stroke-[1.5]" />
          </span>
        </span>
        <span className="flex flex-col items-center gap-0.5">
          <Heart className="size-7 stroke-[1.5]" aria-label={like} />
          <span className="text-[11px]">12.4K</span>
        </span>
        <span className="flex flex-col items-center gap-0.5">
          <MessageCircle className="size-7 stroke-[1.5]" aria-label={comment} />
          <span className="text-[11px]">328</span>
        </span>
        <span className="flex flex-col items-center gap-0.5">
          <Bookmark className="size-7 stroke-[1.5]" aria-label={save} />
          <span className="text-[11px]">891</span>
        </span>
        <span className="flex flex-col items-center gap-0.5">
          <ShareNodes className="size-7 stroke-[1.5]" aria-label={share} />
          <span className="text-[11px]">214</span>
        </span>
        <span className="mt-1 inline-flex size-9 items-center justify-center rounded-full bg-white/15">
          <Music className="size-4 stroke-[1.5]" />
        </span>
      </div>
      <div className="absolute right-16 bottom-16 left-3">
        <p className="text-[14px] font-normal">@{handle}</p>
        <p className="mt-1 line-clamp-2 text-[13px] font-normal text-white/90">
          {title}
        </p>
        <p className="mt-1 flex items-center gap-1 text-[12px] text-white/80">
          <Music className="size-3.5 stroke-[1.5]" />
          {sound}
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
    <div className="flex h-full flex-col bg-background px-3 pt-11 pb-5 text-foreground">
      <div className="mb-4 flex items-center justify-center">
        <ThreadsIcon className="size-6" />
      </div>
      <div className="flex gap-2.5">
        <div className="flex flex-col items-center">
          <Avatar name={author} />
          <span className="mt-1 w-px flex-1 bg-muted" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-normal">{author}</p>
          <p className="mt-1 text-[14px] font-normal leading-snug">{title}</p>
          <div className="mt-2 overflow-hidden rounded-xl bg-muted">
            <SlideImage src={src} alt={title} className="w-full object-contain" />
          </div>
          <div className="mt-2.5 flex items-center gap-4 text-foreground">
            <Heart className="size-5 stroke-[1.5]" aria-label={like} />
            <MessageCircle className="size-5 stroke-[1.5]" aria-label={comment} />
            <Repeat className="size-5 stroke-[1.5]" aria-label={repost} />
            <Send className="size-5 stroke-[1.5]" aria-label={share} />
          </div>
        </div>
      </div>
    </div>
  );
}

function XPreview({
  src,
  author,
  handle,
  title,
  like,
  comment,
  repost,
}: {
  src: string;
  author: string;
  handle: string;
  title: string;
  like: string;
  comment: string;
  repost: string;
}) {
  return (
    <div className="flex h-full flex-col bg-background px-3 pt-11 pb-5 text-foreground">
      <div className="mb-3 flex items-center justify-center">
        <SiX className="size-4" />
      </div>
      <div className="flex gap-2.5">
        <Avatar name={author} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-normal">
            {author}{" "}
            <span className="text-muted-foreground">@{handle}</span>
          </p>
          <p className="mt-1 text-[14px] font-normal leading-snug">{title}</p>
          <div className="mt-2 overflow-hidden rounded-2xl bg-muted">
            <SlideImage src={src} alt={title} className="w-full object-contain" />
          </div>
          <div className="mt-2.5 flex items-center justify-between pr-4 text-muted-foreground">
            <MessageCircle className="size-4 stroke-[1.5]" aria-label={comment} />
            <Repeat className="size-4 stroke-[1.5]" aria-label={repost} />
            <Heart className="size-4 stroke-[1.5]" aria-label={like} />
            <ShareNodes className="size-4 stroke-[1.5]" />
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
    <div className="w-full max-w-[28rem] overflow-hidden rounded-md bg-background text-foreground shadow-none">
      <div className="flex items-start gap-2 px-3 py-3">
        <Avatar name={author} className="size-12" />
        <div className="min-w-0">
          <p className="truncate text-[14px] font-normal">{author}</p>
          <p className="truncate text-[12px] text-muted-foreground">{bio}</p>
        </div>
      </div>
      <p className="px-3 pb-2 text-[14px] font-normal leading-snug">{title}</p>
      <div className="bg-muted">
        <SlideImage src={src} alt={title} className="max-h-[28rem] w-full object-contain" />
      </div>
      <div className="grid grid-cols-4 px-1 py-1 text-[12px] font-normal text-muted-foreground">
        <span className="rounded-md px-2 py-2 text-center">{like}</span>
        <span className="rounded-md px-2 py-2 text-center">{comment}</span>
        <span className="rounded-md px-2 py-2 text-center">{repost}</span>
        <span className="rounded-md px-2 py-2 text-center">{send}</span>
      </div>
    </div>
  );
}
