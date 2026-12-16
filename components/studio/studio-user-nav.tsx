"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FlameIcon as Flame } from "@/components/icons/flame";
import { GlobeIcon as Globe } from "@/components/icons/globe";
import { LanguagesIcon as Languages } from "@/components/icons/languages";
import { LogOutIcon as LogOut } from "@/components/icons/log-out";
import { MessageSquareTextIcon as MessageSquare } from "@/components/icons/message-square-text";
import { MoreIcon as More } from "@/components/icons/more";
import { SearchIcon as Search } from "@/components/icons/search";
import { SendIcon as FeedbackIcon } from "@/components/icons/send";
import { SettingsIcon as Settings } from "@/components/icons/settings";
import { ShareNodesIcon as ShareNodes } from "@/components/icons/share-nodes";
import { UserIcon as User } from "@/components/icons/user";
import { useQueryClient } from "@tanstack/react-query";
import { signOut, useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";

import { AuthModal } from "@/components/auth/auth-modal";
import { FeedbackDialog } from "@/components/help/feedback-dialog";
import {
  InstagramIcon,
  TelegramIcon,
  ThreadsIcon,
} from "@/components/landing/brand-icons";
import { ProfileSettingsDialog } from "@/components/studio/profile-settings-dialog";
import { AdminVerifiedBadge } from "@/components/studio/ui/admin-verified-badge";
import { StudioAvatar } from "@/components/studio/ui/studio-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { locales, type AppLocale } from "@/lib/i18n/config";
import { setAppLocale } from "@/lib/i18n/set-locale";
import { SOCIAL_LINKS } from "@/lib/social";
import { invalidateStudioProfile, useMyProfile } from "@/lib/studio/queries";
import { supportMailto } from "@/lib/support";
import { cn } from "@/lib/utils";

const itemClass =
  "cursor-pointer gap-3 rounded-xl px-3 py-2.5 text-[14px] text-foreground focus:bg-muted/50";

const iconClass = "size-4 shrink-0 stroke-[1.75] text-foreground";

function NavItem({
  icon,
  label,
  onSelect,
  className,
}: {
  icon: ReactNode;
  label: string;
  onSelect: () => void;
  className?: string;
}) {
  return (
    <DropdownMenuItem className={cn(itemClass, className)} onSelect={onSelect}>
      {icon}
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </DropdownMenuItem>
  );
}

function NavLinkItem({
  href,
  icon,
  label,
  external,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  external?: boolean;
}) {
  return (
    <DropdownMenuItem className={itemClass} asChild>
      {external ? (
        <a href={href} target="_blank" rel="noreferrer">
          {icon}
          <span className="min-w-0 flex-1 truncate">{label}</span>
        </a>
      ) : (
        <Link href={href}>
          {icon}
          <span className="min-w-0 flex-1 truncate">{label}</span>
        </Link>
      )}
    </DropdownMenuItem>
  );
}

export function StudioUserNav({
  onCommunity,
  showFeedback = true,
  showName = false,
}: {
  /** Optional editor-only mobile community publish entry. */
  onCommunity?: () => void;
  showFeedback?: boolean;
  /** Show display name next to the avatar (editor header). */
  showName?: boolean;
}) {
  const t = useTranslations("studio.userNav");
  const tHelp = useTranslations("studio.helpFab");
  const tCommon = useTranslations("common");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const { data: session, status } = useSession();
  const queryClient = useQueryClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [localePending, startLocaleTransition] = useTransition();

  const pickLocale = (next: AppLocale) => {
    if (next === locale || localePending) return;
    startLocaleTransition(async () => {
      const res = await setAppLocale(next);
      if (res.ok) router.refresh();
    });
  };

  const signedIn = status === "authenticated" && Boolean(session?.user);
  const isAdmin = session?.user?.role === "ADMIN";
  const profile = useMyProfile(signedIn);

  useEffect(() => {
    const onProfileChanged = () => {
      void invalidateStudioProfile(queryClient);
    };
    window.addEventListener("studio:profile-changed", onProfileChanged);
    return () =>
      window.removeEventListener("studio:profile-changed", onProfileChanged);
  }, [queryClient]);

  const userEmail = profile.data?.email ?? session?.user?.email ?? "";
  const userName =
    profile.data?.name?.trim() ||
    session?.user?.name?.trim() ||
    userEmail ||
    t("account");
  const userLetter = (userName[0] || "U").toUpperCase();
  const avatarSrc = profile.data?.image ?? session?.user?.image ?? null;

  if (!signedIn) {
    return (
      <>
        <Button
          type="button"
          variant="secondary"
          className="rounded-md border-none bg-muted/30 px-3.5 text-[13px] font-medium shadow-none hover:bg-muted/50 dark:bg-white/10 dark:text-foreground dark:backdrop-blur-md dark:hover:bg-white/16"
          onClick={() => setAuthOpen(true)}
        >
          {t("signIn")}
        </Button>
        <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
      </>
    );
  }

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={t("accountMenu")}
            className={cn(
              "inline-flex items-center outline-none transition-[background-color,opacity] duration-200 delay-75",
              "focus-visible:ring-2 focus-visible:ring-ring/20",
              "bg-muted/30 hover:bg-muted/50 data-[state=open]:bg-muted/50",
              "dark:bg-white/10 dark:backdrop-blur-md dark:hover:bg-white/16 dark:data-[state=open]:bg-white/16",
              showName ? "gap-2 rounded-md px-1.5 py-1" : "rounded-md p-0.5",
            )}
          >
            <StudioAvatar
              letter={userLetter}
              name={userName}
              src={avatarSrc}
              className={
                showName ? "size-8 text-[12px]" : "size-8 text-[12px]"
              }
            />
            {showName ? (
              <span className="hidden max-w-[8rem] truncate text-[13px] font-normal text-foreground sm:inline">
                {userName}
              </span>
            ) : null}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side="bottom"
          align="end"
          sideOffset={10}
          className="w-[260px] overflow-hidden rounded-2xl p-2"
        >
          <div className="flex items-center gap-3 px-2 py-2.5">
            <StudioAvatar
              letter={userLetter}
              name={userName}
              src={avatarSrc}
              className="size-9 text-[13px]"
            />
            <div className="min-w-0 flex-1">
              <p className="flex min-w-0 items-center gap-1 text-[14px] font-semibold tracking-tight text-foreground">
                <span className="truncate">{userName}</span>
                {isAdmin ? (
                  <AdminVerifiedBadge label={t("verifiedAdmin")} />
                ) : null}
              </p>
              {userEmail && userEmail !== userName ? (
                <p className="truncate text-[12px] text-muted-foreground">
                  {userEmail}
                </p>
              ) : null}
            </div>
          </div>

          <DropdownMenuSeparator className="my-1.5 bg-border/50" />

        
          <NavItem
            icon={<User className={iconClass} />}
            label={t("profile")}
            onSelect={() => setAccountOpen(true)}
          />
          {showFeedback ? (
            <NavItem
              icon={<FeedbackIcon className={iconClass} />}
              label={t("feedback")}
              onSelect={() => setFeedbackOpen(true)}
            />
          ) : null}

          <DropdownMenuSub>
            <DropdownMenuSubTrigger
              className={cn(itemClass, "data-[state=open]:bg-muted/50")}
            >
              <More className={iconClass} />
              <span className="min-w-0 flex-1 truncate">{t("more")}</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="rounded-2xl p-1.5">
              <NavLinkItem
                href="/help"
                icon={<Search className={iconClass} />}
                label={tHelp("helpCenter")}
              />
              <NavLinkItem
                href="/whats-new"
                icon={<Flame className={iconClass} />}
                label={tHelp("whatsNew")}
              />
              <NavLinkItem
                href={supportMailto()}
                icon={<MessageSquare className={iconClass} />}
                label={tHelp("contactSupport")}
                external
              />
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuSeparator className="my-1.5 bg-border/50" />

          <DropdownMenuSub>
            <DropdownMenuSubTrigger
              className={cn(itemClass, "data-[state=open]:bg-muted/50")}
            >
              <ShareNodes className={iconClass} />
              <span className="min-w-0 flex-1 truncate">{t("social")}</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="rounded-2xl p-1.5">
              <NavLinkItem
                href={SOCIAL_LINKS.threads}
                icon={<ThreadsIcon className={iconClass} />}
                label={t("threads")}
                external
              />
              <NavLinkItem
                href={SOCIAL_LINKS.telegram}
                icon={<TelegramIcon className={iconClass} />}
                label={t("telegram")}
                external
              />
              <NavLinkItem
                href={SOCIAL_LINKS.instagram}
                icon={<InstagramIcon className={iconClass} />}
                label={t("instagram")}
                external
              />
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuSub>
            <DropdownMenuSubTrigger
              className={cn(itemClass, "data-[state=open]:bg-muted/50")}
            >
              <Languages className={iconClass} />
              <span className="min-w-0 flex-1 truncate">{t("language")}</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="rounded-2xl p-1.5">
              {locales.map((code) => (
                <DropdownMenuItem
                  key={code}
                  disabled={localePending}
                  onSelect={() => pickLocale(code)}
                  className={cn(
                    itemClass,
                    code === locale && "bg-muted/50 font-medium",
                  )}
                >
                  {tCommon(`languages.${code}`)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          {isAdmin ? (
            <NavItem
              icon={<Settings className={iconClass} />}
              label={t("adminConsole")}
              onSelect={() => router.push("/admin")}
            />
          ) : null}

          {onCommunity ? (
            <NavItem
              icon={<Globe className={iconClass} />}
              label={t("publish")}
              onSelect={onCommunity}
            />
          ) : null}

          <DropdownMenuSeparator className="my-1.5 bg-border/50" />

          <NavItem
            icon={<LogOut className={iconClass} />}
            label={t("logOut")}
            onSelect={() => signOut({ callbackUrl: "/" })}
          />
        </DropdownMenuContent>
      </DropdownMenu>

      <ProfileSettingsDialog open={accountOpen} onOpenChange={setAccountOpen} />
      {showFeedback ? (
        <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
      ) : null}
    </>
  );
}
