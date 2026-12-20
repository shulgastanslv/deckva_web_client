"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { LogOutIcon as LogOut } from "@/components/icons/log-out";
import { ContrastIcon as Contrast } from "@/components/icons/contrast";
import { LanguagesIcon as Languages } from "@/components/icons/languages";
import { LifeBuoyIcon as LifeBuoy } from "@/components/icons/life-buoy";
import { MailIcon as Mail } from "@/components/icons/mail";
import { MessageSquareTextIcon as MessageSquareText } from "@/components/icons/message-square-text";
import { ShieldIcon as Shield } from "@/components/icons/shield";
import { isStaffRole } from "@/lib/admin/roles";
import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { NewspaperIcon } from "@/components/icons/newspaper";
import { UserRoundCogIcon as UserRoundCog } from "@/components/icons/user-round-cog";
import { signOut, useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { AuthModal } from "@/components/auth/auth-modal";
import { FeedbackMenu } from "@/components/studio/feedback-menu";
import { UserSettingsDialog } from "@/components/studio/settings/user-settings-dialog";
import { StudioAvatar } from "@/components/studio/ui/studio-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setAppLocale } from "@/lib/i18n/set-locale";
import { locales, type AppLocale } from "@/lib/i18n/config";
import { CONTACT_MAILTO, SOCIAL_LINKS } from "@/lib/social";
import { cn } from "@/lib/utils";
import {
  InstagramIcon,
  TelegramIcon,
  ThreadsIcon,
} from "@/components/landing/brand-icons";
import { UserRoundCheckIcon } from "../icons/user-round-check";
import { UserIcon } from "../icons/user";

type ThemeValue = "light" | "dark" | "system";

const itemClass =
  "cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50";

export function StudioUserNav({
  variant = "header",
}: {
  variant?: "header" | "sidebar";
}) {
  const t = useTranslations("studio.userNav");
  const tc = useTranslations("common");
  const chrome = useTranslations("landing.chrome");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const { data: session, status } = useSession();
  const { theme, setTheme } = useTheme();
  const [authOpen, setAuthOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [localePending, startLocaleTransition] = useTransition();

  useEffect(() => {
    setMounted(true);
  }, []);

  const signedIn = status === "authenticated" && Boolean(session?.user);
  const userEmail = session?.user?.email ?? "";
  const userName =
    session?.user?.name?.trim() || userEmail || t("account");
  const userLetter = (userName[0] || "U").toUpperCase();
  const avatarSrc = session?.user?.image ?? null;
  const sidebar = variant === "sidebar";

  const themeValue: ThemeValue =
    theme === "light" || theme === "dark" || theme === "system"
      ? theme
      : "system";

  const themeLabel =
    themeValue === "dark"
      ? tc("dark")
      : themeValue === "light"
        ? tc("light")
        : tc("system");

  const pickLocale = (next: AppLocale) => {
    if (next === locale || localePending) return;
    startLocaleTransition(async () => {
      const res = await setAppLocale(next);
      if (res.ok) router.refresh();
    });
  };

  if (!signedIn) {
    return (
      <>
        <Button
          type="button"
          variant="secondary"
          className={cn(
            "rounded-md border-none bg-muted/40 text-[13px] font-normal shadow-none hover:bg-muted/60",
            sidebar ? "h-9 w-full justify-start px-2.5" : "px-3.5",
          )}
          onClick={() => setAuthOpen(true)}
        >
          {t("signIn")}
        </Button>
        <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
      </>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("accountMenu")}
          className={cn(
            "inline-flex cursor-pointer items-center outline-none",
            "focus-visible:ring-2 focus-visible:ring-ring/20",
            sidebar
              ? "h-12 w-full gap-2.5 rounded-md px-3 text-left hover:bg-muted/40 data-[state=open]:bg-muted/40"
              : cn(
                  "rounded-md bg-transparent p-0.5",
                  "hover:bg-muted/50 data-[state=open]:bg-muted/50",
                ),
          )}
        >
          <StudioAvatar
            letter={userLetter}
            name={userName}
            src={avatarSrc}
            className={sidebar ? "size-7 text-[11px]" : "size-8 text-[12px]"}
          />
          {sidebar ? (
            <span className="min-w-0 flex-1 truncate text-[14px] font-normal text-foreground">
              {userName}
            </span>
          ) : null}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={sidebar ? "top" : "bottom"}
        align={sidebar ? "start" : "end"}
        sideOffset={10}
        className="w-[240px] rounded-2xl p-1.5"
      >
        <div className="px-2.5 py-2">
          <p className="truncate text-[13px] font-normal text-foreground">
            {userName}
          </p>
          {userEmail && userEmail !== userName ? (
            <p className="truncate text-[12px] text-muted-foreground">
              {userEmail}
            </p>
          ) : null}
        </div>

        {isStaffRole(session?.user?.role) ? (
          <DropdownMenuItem className={itemClass} asChild>
            <Link href="/admin">
              <Shield className="size-5 stroke-[1.5] text-muted-foreground" />
              {t("adminConsole")}
            </Link>
          </DropdownMenuItem>
        ) : null}

        <DropdownMenuItem
          className={itemClass}
          onSelect={() => setSettingsOpen(true)}
        >
          <UserIcon className="size-5 stroke-[1.5] text-muted-foreground" />
          {t("manageAccount")}
        </DropdownMenuItem>

        <DropdownMenuItem className={itemClass} asChild>
          <a href={CONTACT_MAILTO}>
            <Mail className="size-5 stroke-[1.5] text-muted-foreground" />
            {t("contactUs")}
          </a>
        </DropdownMenuItem>

        <DropdownMenuItem
          className={cn(itemClass, "md:hidden")}
          onSelect={(event) => {
            event.preventDefault();
            setFeedbackOpen(true);
          }}
        >
          <MessageSquareText className="size-5 stroke-[1.5] text-muted-foreground" />
          {t("feedback")}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal data-[state=open]:bg-muted/50">
            <BookOpen className="size-5 stroke-[1.5] text-muted-foreground" />
            <span className="flex-1 text-left">{t("moreInformation")}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            align={sidebar ? "start" : "end"}
            className="min-w-[180px] rounded-2xl p-1.5"
          >
            <DropdownMenuItem className={itemClass} asChild>
              <Link href="/help">
                <BookOpen className="size-5 stroke-[1.5] text-muted-foreground" />
                {t("docs")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className={itemClass} asChild>
              <Link href="/blog">
                <NewspaperIcon className="size-5 stroke-[1.5] text-muted-foreground" />
                {chrome("blog")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className={itemClass} asChild>
              <a
                href={SOCIAL_LINKS.telegram}
                target="_blank"
                rel="noopener noreferrer"
              >
                <LifeBuoy className="size-5 stroke-[1.5] text-muted-foreground" />
                {t("support")}
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem className={itemClass} asChild>
              <Link href="/privacy">
                <Shield className="size-5 stroke-[1.5] text-muted-foreground" />
                {tc("privacy")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className={itemClass} asChild>
              <Link href="/terms">
                <BookOpen className="size-5 stroke-[1.5] text-muted-foreground" />
                {tc("terms")}
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] font-normal text-muted-foreground">
              {t("social")}
            </DropdownMenuLabel>
            <DropdownMenuItem className={itemClass} asChild>
              <a
                href={SOCIAL_LINKS.threads}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ThreadsIcon className="size-5 text-muted-foreground" />
                {t("threads")}
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem className={itemClass} asChild>
              <a
                href={SOCIAL_LINKS.telegram}
                target="_blank"
                rel="noopener noreferrer"
              >
                <TelegramIcon className="size-5 text-muted-foreground" />
                {t("telegram")}
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem className={itemClass} asChild>
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon className="size-5 text-muted-foreground" />
                {t("instagram")}
              </a>
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator />

        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal data-[state=open]:bg-muted/50">
            <Languages className="size-5 stroke-[1.5] text-muted-foreground" />
            <span className="flex-1 text-left">
              {tc(`languages.${locale}`)}
            </span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            align={sidebar ? "start" : "end"}
            className="min-w-[160px] rounded-2xl p-1.5"
          >
            <DropdownMenuRadioGroup
              value={locale}
              onValueChange={(value) => pickLocale(value as AppLocale)}
            >
              {locales.map((code) => (
                <DropdownMenuRadioItem
                  key={code}
                  value={code}
                  disabled={localePending}
                  className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                >
                  {tc(`languages.${code}`)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal data-[state=open]:bg-muted/50">
            <Contrast className="size-5 stroke-[1.5] text-muted-foreground" />
            <span className="flex-1 text-left">
              {mounted ? themeLabel : tc("theme")}
            </span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            align={sidebar ? "start" : "end"}
            className="min-w-[160px] rounded-2xl p-1.5"
          >
            <DropdownMenuRadioGroup
              value={themeValue}
              onValueChange={(value) => setTheme(value)}
            >
              <DropdownMenuRadioItem
                value="light"
                className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
              >
                {tc("light")}
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                value="dark"
                className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
              >
                {tc("dark")}
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                value="system"
                className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
              >
                {tc("system")}
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuItem
          className={itemClass}
          onSelect={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut className="size-5 stroke-[1.5] text-muted-foreground" />
          {t("logOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
      <UserSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      <FeedbackMenu open={feedbackOpen} onOpenChange={setFeedbackOpen} />
    </DropdownMenu>
  );
}
