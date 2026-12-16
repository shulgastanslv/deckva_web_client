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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CloudIcon as Cloud } from "@/components/icons/cloud";
import { CloudOffIcon as CloudOff } from "@/components/icons/cloud-off";
import { MaximizeIcon as Maximize } from "@/components/icons/maximize";
import Logo from "@/components/logo/logo";
import { StudioUserNav } from "@/components/studio/studio-user-nav";
import { useInfinityCanvas } from "@/hooks/use-infinity-canvas";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

const menuItem =
  "cursor-pointer rounded-md px-2 py-2 text-[13px] font-normal focus:bg-muted/50";

const chromeCluster =
  "pointer-events-auto flex items-center gap-1 rounded-md border-0 bg-background px-1 py-0.5 shadow-sm dark:shadow-none";

const ghostBtn =
  "rounded-md border-none bg-transparent shadow-none text-muted-foreground hover:bg-muted/50 hover:text-foreground data-[state=open]:bg-muted/50 data-[state=open]:text-foreground";

/** Compact chrome while generation-panel runs incomplete (new carousel). */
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

  const maximize = () => {
    useInfinityStore.getState().setCanvasRevealed(true);
    onMaximize?.();
  };

  return (
    <>
      <header
        className={cn(
          "pointer-events-none relative z-20 flex h-14 shrink-0 items-center justify-between gap-2 bg-transparent px-3 select-none",
          className,
        )}
      >
        <div className={cn(chromeCluster, "min-w-0")}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  infinityChromeSize,
                  ghostBtn,
                  "shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring/20",
                )}
                aria-label={t("logoMenu")}
              >
                <Logo width={30} height={30} href="" className="block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              sideOffset={8}
              className="min-w-56 rounded-md p-1.5"
            >
              <DropdownMenuItem
                className={menuItem}
                onSelect={() => router.push("/studio")}
              >
                {t("home")}
              </DropdownMenuItem>
              <DropdownMenuItem className={menuItem} onSelect={maximize}>
                {t("canvas")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className={menuItem}
                onSelect={() => router.push("/studio")}
              >
                {t("backStudio")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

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
              "min-w-0 max-w-[12rem] truncate rounded-md border-none px-2.5 font-normal text-foreground shadow-none outline-none hover:bg-muted/50 placeholder:text-muted-foreground sm:max-w-[18rem]",
            )}
            placeholder={t("untitled")}
            aria-label={t("untitled")}
          />

          <Button
            type="button"
            size="icon"
            variant="ghost"
            className={cn(
              infinityChromeSize,
              "rounded-md hover:opacity-80",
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

        <div className={cn(chromeCluster, "gap-1.5")}>
          {signedIn ? (
            <StudioUserNav variant="header" />
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                infinityChromeH,
                infinityChromeText,
                ghostBtn,
                "px-2.5",
              )}
              onClick={() => setAuthOpen(true)}
            >
              {tc("signIn")}
            </Button>
          )}

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn(
              infinityChromeH,
              infinityChromeText,
              ghostBtn,
              "gap-1.5 px-2.5",
            )}
            aria-label={t("openEditor")}
            onClick={maximize}
          >
            <Maximize className={infinityChromeIcon} />
            <span className="hidden sm:inline">{t("openEditor")}</span>
          </Button>
        </div>
      </header>

      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
