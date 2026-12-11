"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { BellIcon as Bell } from "@/components/icons/bell";
import { CameraIcon } from "@/components/icons/camera";
import { LineChartIcon as ChartLineUp } from "@/components/icons/line-chart";
import { CheckIcon as Check } from "@/components/icons/check";
import { LanguagesIcon as Languages } from "@/components/icons/languages";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { LogOutIcon as LogOut } from "@/components/icons/log-out";
import { MonitorIcon as Monitor } from "@/components/icons/monitor";
import { MoonIcon as Moon } from "@/components/icons/moon";
import { SunIcon as Sun } from "@/components/icons/sun";
import { TrashIcon as Trash2 } from "@/components/icons/trash";
import { UserRoundIcon as UserRound } from "@/components/icons/user-round";
import { signOut, useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";

import { deleteAccount, updateProfile } from "@/actions/user";
import { AdminVerifiedBadge } from "@/components/studio/ui/admin-verified-badge";
import { GenerationHeatmap } from "@/components/studio/ui/generation-heatmap";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { navIconClass } from "@/components/canvas/sidebar/sidebar-ui";
import { controlH } from "@/components/ui/control";
import { fileToDataUrl } from "@/lib/image/file-to-data-url";
import {
  localeLabels,
  locales,
  type AppLocale,
} from "@/lib/i18n/config";
import { setAppLocale } from "@/lib/i18n/set-locale";
import { messages } from "@/lib/messages";
import type {
  GenerationDayPoint,
  GenerationUsageStats,
} from "@/lib/studio/generations";
import {
  DEFAULT_NOTIFY_PREFS,
  readNotifyPrefs,
  writeNotifyPrefs,
  type NotifyPrefs,
} from "@/lib/notify-prefs";
import {
  isPublicSuggestHidden,
  setPublicSuggestHidden,
} from "@/lib/studio/public-suggest-prefs";
import { DAILY_GENERATION_LIMIT } from "@/lib/studio/plans";
import {
  invalidateStudioProfile,
  useGenerationStatus,
  useMyProfile,
} from "@/lib/studio/queries";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

type Section =
  | "profile"
  | "statistics"
  | "notifications"
  | "preferences"
  | "account";

type UsageState = {
  remaining: number;
  used: number;
  limit: number;
  unlimited: boolean;
  days: GenerationDayPoint[];
  stats: GenerationUsageStats;
};

const EMPTY_STATS: GenerationUsageStats = {
  total: 0,
  mostActiveMonth: null,
  mostActiveDay: null,
  longestStreak: 0,
  currentStreak: 0,
};

const NAV_IDS: { id: Section; icon: typeof UserRound }[] = [
  { id: "profile", icon: UserRound },
  { id: "statistics", icon: ChartLineUp },
  { id: "notifications", icon: Bell },
  { id: "preferences", icon: Monitor },
  { id: "account", icon: LogOut },
];

export function ProfileSettingsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: session, update } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("dialogs.settings");
  const [localePending, startLocaleTransition] = useTransition();
  const [section, setSection] = useState<Section>("profile");
  const [themeMounted, setThemeMounted] = useState(false);
  const [name, setName] = useState("");
  const [initialName, setInitialName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState<string | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState("");

  const [notify, setNotify] = useState<NotifyPrefs>(DEFAULT_NOTIFY_PREFS);
  const [showPublicSuggest, setShowPublicSuggest] = useState(true);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const signedIn = session?.user != null;
  const profileQuery = useMyProfile(open && signedIn);
  const generationQuery = useGenerationStatus(open && signedIn);

  const usage: UsageState = useMemo(() => {
    const status = generationQuery.data;
    if (!status) {
      return {
        remaining: DAILY_GENERATION_LIMIT,
        used: 0,
        limit: DAILY_GENERATION_LIMIT,
        unlimited: false,
        days: [],
        stats: EMPTY_STATS,
      };
    }
    return {
      remaining: status.entitlement.remaining,
      used: status.entitlement.used,
      limit: status.entitlement.limit,
      unlimited: Boolean(status.entitlement.unlimited),
      days: status.days ?? [],
      stats: status.stats ?? EMPTY_STATS,
    };
  }, [generationQuery.data]);

  const loading =
    open &&
    (!hydrated ||
      (profileQuery.isPending && !profileQuery.data) ||
      (generationQuery.isPending && !generationQuery.data));

  const nav = NAV_IDS.map((item) => ({
    ...item,
    label: t(`nav.${item.id}`),
  }));

  const avatarSrc = image || session?.user?.image || null;
  const initial = (name.trim()[0] || email[0] || "U").toUpperCase();
  const isDark = themeMounted && resolvedTheme === "dark";

  const nameDirty = name.trim() !== initialName.trim();
  const canSaveProfile = nameDirty && name.trim().length > 0;

  useEffect(() => {
    setThemeMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setHydrated(false);
      return;
    }
    setSection("profile");
    setError(null);
    setSaved(false);
    setDeleteConfirm("");
    setNotify(readNotifyPrefs());
    setShowPublicSuggest(!isPublicSuggestHidden());
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (profileQuery.isError) {
      setError(
        profileQuery.error instanceof Error
          ? profileQuery.error.message
          : messages.errors.generic,
      );
      setHydrated(true);
      return;
    }
    const profile = profileQuery.data;
    if (!profile) return;
    setName(profile.name ?? "");
    setInitialName(profile.name ?? "");
    setEmail(profile.email);
    setImage(profile.image);
    setHydrated(true);
  }, [open, profileQuery.data, profileQuery.isError, profileQuery.error]);

  const sectionTitle = useMemo(
    () => nav.find((item) => item.id === section)?.label ?? t("title"),
    [nav, section, t],
  );

  const onSaveProfile = async () => {
    setError(null);
    setSaved(false);
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError(t("validation.enterName"));
      return;
    }

    setSaving(true);
    try {
      const res = await updateProfile({
        name: trimmedName,
        image: image ?? null,
      });
      if (!res.success) {
        setError((res as { error: string }).error);
        return;
      }
      // Remote URLs can live in the JWT; data URLs stay in DB + local profile cache.
      const sessionImage =
        typeof res.image === "string" && /^https?:\/\//i.test(res.image)
          ? res.image
          : null;
      await update({ name: res.name, image: sessionImage });
      setImage(res.image);
      setInitialName(res.name ?? trimmedName);
      setSaved(true);
      void invalidateStudioProfile(queryClient);
      window.dispatchEvent(new CustomEvent("studio:profile-changed"));
    } finally {
      setSaving(false);
    }
  };

  const onPickAvatar = async (file: File | null) => {
    if (!file) return;
    setError(null);
    setSaved(false);
    if (!file.type.startsWith("image/")) {
      setError(messages.errors.chooseImage);
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file, {
        maxEdge: 384,
        quality: 0.82,
      });
      if (dataUrl.length > 450_000) {
        setError(messages.errors.assetTooLarge);
        return;
      }
      setSaving(true);
      const res = await updateProfile({ image: dataUrl });
      if (!res.success) {
        setError((res as { error: string }).error);
        return;
      }
      setImage(res.image);
      setSaved(true);
      void invalidateStudioProfile(queryClient);
      window.dispatchEvent(new CustomEvent("studio:profile-changed"));
    } catch {
      setError(messages.errors.readAvatar);
    } finally {
      setSaving(false);
    }
  };

  const onRemoveAvatar = async () => {
    if (!avatarSrc || saving) return;
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      const res = await updateProfile({ image: null });
      if (!res.success) {
        setError((res as { error: string }).error);
        return;
      }
      setImage(null);
      await update({ image: null });
      setSaved(true);
      void invalidateStudioProfile(queryClient);
      window.dispatchEvent(new CustomEvent("studio:profile-changed"));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    setError(null);
    setDeleting(true);
    try {
      const res = await deleteAccount({
        confirm: deleteConfirm,
      });
      if (!res.success) {
        setError((res as { error: string }).error);
        return;
      }
      onOpenChange(false);
      await signOut({ callbackUrl: "/" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className="flex h-[min(92dvh,500px)] max-h-[min(92dvh,560px)] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-[820px]"
      >
        <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col sm:flex-row">
          <aside className="flex w-full min-w-0 shrink-0 flex-col gap-3 bg-muted/20 px-3.5 py-3 sm:w-56 sm:overflow-y-auto">
            <div className="hidden sm:block">
              <DialogTitle className="text-[14px] font-semibold tracking-tight">
                {t("title")}
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-[13px] text-muted-foreground">
                {t("accountBilling")}
              </DialogDescription>
            </div>
            <div className="sm:hidden">
              <DialogTitle className="text-[14px] font-semibold tracking-tight">
                {t("title")}
              </DialogTitle>
            </div>

            <nav className="flex gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:flex-col sm:overflow-visible">
              {nav.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSection(item.id);
                      setError(null);
                      setSaved(false);
                    }}
                    className={cn(
                      controlH,
                      "inline-flex shrink-0 items-center gap-2.5 rounded-md px-3 text-left text-[13px] font-normal transition-colors",
                      active
                        ? "bg-background text-foreground"
                        : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                    )}
                  >
                    <Icon className={navIconClass} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <div className="shrink-0 px-5 pt-3 pb-2 sm:pt-4">
              <h3 className="text-[14px] font-semibold tracking-tight">
                {sectionTitle}
              </h3>
            </div>

            <div
              className={cn(
                "min-h-0 flex-1 overscroll-contain px-5 py-3",
                section === "statistics"
                  ? "overflow-hidden touch-pan-y"
                  : "overflow-y-auto",
              )}
            >
              {loading ? (
                <div className="flex h-48 items-center justify-center">
                  <Loader2 className="size-4 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <>
                  {section === "profile" ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                          <div className="relative group cursor-pointer">
                            <Avatar className="size-16 rounded-full ring-1 ring-border/20">
                              {avatarSrc ? (
                                <AvatarImage
                                  src={avatarSrc}
                                  alt={name || email}
                                  referrerPolicy="no-referrer"
                                  className="rounded-full object-cover"
                                />
                              ) : null}
                              <AvatarFallback className="rounded-full bg-primary text-lg font-semibold text-primary-foreground">
                                {initial}
                              </AvatarFallback>
                            </Avatar>
                            <div className="absolute inset-0 hidden items-center justify-center rounded-full bg-foreground/40 transition-all group-hover:flex">
                              <CameraIcon className="size-5 text-background" />
                            </div>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                              disabled={saving}
                              onChange={(event) => {
                                const file = event.target.files?.[0] ?? null;
                                event.target.value = "";
                                void onPickAvatar(file);
                              }}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[13px] font-normal">{t("profilePicture")}</p>
                            <p className="mt-1 text-[12px] text-muted-foreground">
                              {t("profilePictureHint")}
                            </p>
                            {avatarSrc ? (
                              <button
                                type="button"
                                disabled={saving}
                                aria-label={t("removeAvatarAria")}
                                onClick={() => void onRemoveAvatar()}
                                className="mt-2 inline-flex items-center gap-1.5 rounded-md px-0 text-[12px] font-normal text-muted-foreground transition-colors hover:text-destructive disabled:opacity-40"
                              >
                                <Trash2 className="size-5 stroke-[1.5]" />
                                {t("removeAvatar")}
                              </button>
                            ) : null}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Label
                            htmlFor="profile-name"
                            className="inline-flex items-center gap-1.5 text-[12px]"
                          >
                            {t("displayName")}
                            {isAdmin ? (
                              <AdminVerifiedBadge label={t("verifiedAdmin")} />
                            ) : null}
                          </Label>
                          <Input
                            id="profile-name"
                            value={name}
                            onChange={(event) => {
                              setName(event.target.value);
                              setSaved(false);
                            }}
                            placeholder={t("yourName")}
                            autoComplete="name"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="profile-email" className="text-[12px]">
                            {t("email")}
                          </Label>
                          <Input
                            id="profile-email"
                            value={email}
                            readOnly
                            tabIndex={-1}
                            className="bg-muted/30 text-muted-foreground hover:bg-muted/30"
                          />
                        </div>

                    </div>
                  ) : null}

                  {section === "statistics" ? (
                    <div className="flex h-full min-h-0 flex-col gap-3 overflow-hidden">
                      <div className="min-h-0 flex-1 overflow-hidden">
                        <GenerationHeatmap
                          days={usage.days}
                          stats={usage.stats}
                          remaining={usage.remaining}
                          limit={usage.limit}
                          unlimited={usage.unlimited}
                          className="h-full"
                        />
                      </div>
                      <p className="shrink-0 px-0.5 text-[12px] text-muted-foreground">
                        {usage.unlimited
                          ? t("unlimitedUsage")
                          : t("dailyUsage", {
                              remaining: usage.remaining,
                              limit: usage.limit,
                            })}
                      </p>
                    </div>
                  ) : null}

                  {section === "notifications" ? (
                    <div className="space-y-3">
                      {(
                        [
                          {
                            key: "product" as const,
                            label: t("notifyProduct"),
                            hint: t("notifyProductHint"),
                          },
                          {
                            key: "community" as const,
                            label: t("notifyCommunity"),
                            hint: t("notifyCommunityHint"),
                          },
                          {
                            key: "email" as const,
                            label: t("notifyEmail"),
                            hint: t("notifyEmailHint"),
                          },
                        ] as const
                      ).map((row) => (
                        <div
                          key={row.key}
                          className="flex items-center justify-between gap-4 rounded-md bg-muted/40 px-3.5 py-3"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-normal">{row.label}</p>
                            <p className="mt-0.5 text-[12px] text-muted-foreground">
                              {row.hint}
                            </p>
                          </div>
                          <Switch
                            checked={notify[row.key]}
                            onCheckedChange={(checked) => {
                              setNotify((prev) => {
                                const next = { ...prev, [row.key]: checked };
                                writeNotifyPrefs(next);
                                return next;
                              });
                            }}
                            aria-label={row.label}
                          />
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {section === "preferences" ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-4 rounded-md bg-muted/40 px-3.5 py-3">
                        <div className="min-w-0">
                          <p className="text-[13px] font-normal">{t("appearance")}</p>
                          <p className="mt-0.5 text-[12px] text-muted-foreground">
                            {t("appearanceHint")}
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          {isDark ? (
                            <Moon className="size-5 stroke-[1.5] text-muted-foreground" />
                          ) : (
                            <Sun className="size-5 stroke-[1.5] text-muted-foreground" />
                          )}
                          <Switch
                            checked={isDark}
                            onCheckedChange={(checked) =>
                              setTheme(checked ? "dark" : "light")
                            }
                            aria-label={t("darkThemeAria")}
                          />
                        </div>
                      </div>

                      <div className="rounded-md bg-muted/40 px-3.5 py-3">
                        <div className="flex items-start gap-2.5">
                          <Languages className={cn(navIconClass, "mt-0.5 text-muted-foreground")} />
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-normal">{t("language")}</p>
                            <p className="mt-0.5 text-[12px] text-muted-foreground">
                              {t("languageHint")}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-1 rounded-md bg-muted/40 p-1">
                              {locales.map((code) => (
                                <button
                                  key={code}
                                  type="button"
                                  disabled={localePending}
                                  onClick={() => {
                                    if (code === locale || localePending) return;
                                    startLocaleTransition(async () => {
                                      const res = await setAppLocale(code);
                                      if (res.ok) router.refresh();
                                    });
                                  }}
                                  className={cn(
                                    controlH,
                                    "inline-flex items-center rounded-md px-3 text-[13px] font-normal transition-colors disabled:opacity-60",
                                    code === locale
                                      ? "bg-background text-foreground"
                                      : "text-muted-foreground hover:text-foreground",
                                  )}
                                >
                                  {localeLabels[code]}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 rounded-md bg-muted/40 px-3.5 py-3">
                        <div className="min-w-0">
                          <p className="text-[13px] font-normal">{t("publicSuggest")}</p>
                          <p className="mt-0.5 text-[12px] text-muted-foreground">
                            {t("publicSuggestHint")}
                          </p>
                        </div>
                        <Switch
                          checked={showPublicSuggest}
                          onCheckedChange={(checked) => {
                            setShowPublicSuggest(checked);
                            setPublicSuggestHidden(!checked);
                          }}
                          aria-label={t("publicSuggestAria")}
                        />
                      </div>

                    </div>
                  ) : null}

                  {section === "account" ? (
                    <div className="space-y-3.5">
                      <div className="rounded-md bg-muted/40 px-3.5 py-3">
                        <p className="text-[13px] font-normal">{t("signOut")}</p>
                        <p className="mt-0.5 text-[12px] text-muted-foreground">
                          {t("signOutHint")}
                        </p>
                        <Button
                          type="button"
                          variant="secondary"
                          className="mt-3"
                          onClick={() => {
                            onOpenChange(false);
                            void signOut({ callbackUrl: "/" });
                          }}
                        >
                          <LogOut className="size-5 stroke-[1.5]" />
                          {t("signOut")}
                        </Button>
                      </div>

                      <div className="rounded-md bg-destructive/10 px-3.5 py-3">
                        <p className="text-[13px] font-normal text-destructive">
                          {t("deleteAccount")}
                        </p>
                        <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                          {t("deleteAccountHint")}
                        </p>

                        <div className="mt-3 space-y-1.5">
                          <Label htmlFor="delete-confirm" className="text-[12px]">
                            {t("typeDelete")}
                          </Label>
                          <Input
                            id="delete-confirm"
                            value={deleteConfirm}
                            onChange={(event) =>
                              setDeleteConfirm(event.target.value)
                            }
                            placeholder={t("deletePlaceholder")}
                            className="bg-background/80"
                            autoComplete="off"
                          />
                        </div>

                        <Button
                          type="button"
                          variant="destructive"
                          className="mt-3"
                          disabled={
                            deleting ||
                            deleteConfirm.trim().toUpperCase() !== "DELETE"
                          }
                          onClick={() => void onDelete()}
                        >
                          {deleting ? (
                            <Loader2 className="size-5 animate-spin" />
                          ) : (
                            <Trash2 className="size-5 stroke-[1.5]" />
                          )}
                          {t("deleteAccount")}
                        </Button>
                      </div>

                      {error ? (
                        <p className="text-[12px] text-destructive">{error}</p>
                      ) : null}
                    </div>
                  ) : null}
                </>
              )}
            </div>

            {!loading && section === "profile" ? (
              <div className="flex shrink-0 flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <div className="min-h-4 text-[12px]">
                  {error ? (
                    <p className="text-destructive">{error}</p>
                  ) : saved ? (
                    <p className="inline-flex items-center gap-1 text-foreground">
                      <Check className="size-3.5" />
                      {t("saved")}
                    </p>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    className="flex-1 rounded-md sm:flex-none"
                    onClick={() => onOpenChange(false)}
                    disabled={saving}
                  >
                    {t("cancel")}
                  </Button>
                  <Button
                    type="button"
                    className="flex-1 rounded-md sm:flex-none"
                    disabled={saving || !canSaveProfile}
                    onClick={() => void onSaveProfile()}
                  >
                    {saving ? (
                      <Loader2 className="size-5 animate-spin" />
                    ) : (
                      t("save")
                    )}
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
