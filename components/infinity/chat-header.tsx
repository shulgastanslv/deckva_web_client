"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { AuthModal } from "@/components/auth/auth-modal";
import {
  infinityChromeH,
  infinityChromeIcon,
  infinityChromeSize,
  infinityChromeText,
} from "@/components/infinity/chrome-ui";
import { ArrowLeftIcon as ArrowLeft } from "@/components/icons/arrow-left";
import { CloudIcon as Cloud } from "@/components/icons/cloud";
import { CloudOffIcon as CloudOff } from "@/components/icons/cloud-off";
import { Button } from "@/components/ui/button";
import Logo from "@/components/logo/logo";
import { StudioUserNav } from "@/components/studio/studio-user-nav";
import { useInfinityCanvas } from "@/hooks/use-infinity-canvas";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

/** Full-page chat chrome before the canvas is revealed. */
export function InfinityChatHeader({
  className,
  onMaximize,
}: {
  className?: string;
  /** Reveal the full editor (canvas + toolbars). */
  onMaximize?: () => void;
}) {
  const router = useRouter();
  const { status } = useSession();
  const t = useTranslations("infinity.header");
  const tc = useTranslations("common");
  const canvasTitle = useInfinityStore((s) => s.canvasTitle);
  const isDirty = useInfinityStore((s) => s.isDirty);
  const { rename, persist } = useInfinityCanvas();
  const [name, setName] = useState(canvasTitle);
  const [authOpen, setAuthOpen] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const signedIn = status === "authenticated";

  useEffect(() => {
    setName(canvasTitle);
  }, [canvasTitle]);

  const commitName = () => {
    const next = name.trim() || tc("untitledCarousel");
    setName(next);
    if (next !== canvasTitle) void rename(next);
  };

  const openCanvas = () => {
    useInfinityStore.getState().setCanvasRevealed(true);
    onMaximize?.();
  };

  return (
    <>
      <header
        className={cn(
          "relative z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border/40 bg-background px-3.5 select-none md:px-6",
          className,
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="rounded-md text-muted-foreground"
            aria-label={t("backStudio")}
            onClick={() => router.push("/studio")}
          >
            <ArrowLeft className={infinityChromeIcon} />
          </Button>

          <button
            type="button"
            className={cn(
              infinityChromeSize,
              "hidden shrink-0 items-center justify-center rounded-md outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring/20 sm:inline-flex",
            )}
            aria-label={t("home")}
            onClick={() => router.push("/studio")}
          >
            <Logo width={28} height={28} href="" className="block" />
          </button>

          <input
            ref={nameRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            className={cn(
              infinityChromeH,
              infinityChromeText,
              "min-w-0 max-w-[14rem] truncate rounded-md border-none bg-transparent px-2 font-normal text-foreground shadow-none outline-none hover:bg-muted/40 placeholder:text-muted-foreground sm:max-w-[22rem]",
            )}
            placeholder={t("untitled")}
            aria-label={t("untitled")}
          />

          <Button
            type="button"
            size="icon"
            variant="ghost"
            className={cn(
              "rounded-md",
              isDirty
                ? "text-sky-600 hover:text-sky-600 dark:text-sky-400"
                : "text-muted-foreground",
            )}
            title={isDirty ? t("unsaved") : t("saved")}
            aria-label={isDirty ? t("unsaved") : t("saved")}
            onClick={() => void persist()}
          >
            {isDirty ? (
              <CloudOff className={infinityChromeIcon} />
            ) : (
              <Cloud className={infinityChromeIcon} />
            )}
          </Button>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {signedIn ? (
            <StudioUserNav variant="header" />
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className={cn(infinityChromeH, infinityChromeText, "px-2.5")}
              onClick={() => setAuthOpen(true)}
            >
              {tc("signIn")}
            </Button>
          )}

          <Button
            type="button"
            size="sm"
            className="rounded-md px-3.5"
            aria-label={t("openEditor")}
            onClick={openCanvas}
          >
            {t("openEditor")}
          </Button>
        </div>
      </header>

      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
