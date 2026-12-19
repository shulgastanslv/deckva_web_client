"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { signOut, useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  deleteAccount,
  getProfile,
  updateProfile,
} from "@/actions/user";
import { BellIcon as Bell } from "@/components/icons/bell";
import { LanguagesIcon as Languages } from "@/components/icons/languages";
import { LogOutIcon as LogOut } from "@/components/icons/log-out";
import { MonitorIcon as Monitor } from "@/components/icons/monitor";
import { MoonIcon as Moon } from "@/components/icons/moon";
import { SunIcon as Sun } from "@/components/icons/sun";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { UserIcon as User } from "@/components/icons/user";
import {
  sidebarSegmented,
  sidebarSegmentedItem,
  sidebarSegmentedItemActive,
  sidebarSegmentedItemIdle,
} from "@/components/studio/ui/sidebar-ui";
import { StudioAvatar } from "@/components/studio/ui/studio-avatar";
import { Button } from "@/components/ui/button";
import {
  ResponsiveModal,
  ResponsiveModalTitle,
} from "@/components/ui/responsive-modal";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { compressAvatarFile } from "@/lib/studio/compress-avatar";
import { setAppLocale } from "@/lib/i18n/set-locale";
import { locales, type AppLocale } from "@/lib/i18n/config";
import { LocalStorageKey } from "@/lib/keys";
import { cn } from "@/lib/utils";

type SettingsTab = "profile" | "notifications" | "preferences" | "account";

const NOTIFY_KEY = LocalStorageKey.notifyPrefs;

type NotifyPrefs = {
  product: boolean;
  community: boolean;
  email: boolean;
};

function readNotifyPrefs(): NotifyPrefs {
  if (typeof window === "undefined") {
    return { product: true, community: true, email: false };
  }
  try {
    const raw = localStorage.getItem(NOTIFY_KEY);
    if (!raw) return { product: true, community: true, email: false };
    const parsed = JSON.parse(raw) as Partial<NotifyPrefs>;
    return {
      product: parsed.product !== false,
      community: parsed.community !== false,
      email: Boolean(parsed.email),
    };
  } catch {
    return { product: true, community: true, email: false };
  }
}

function writeNotifyPrefs(prefs: NotifyPrefs) {
  try {
    localStorage.setItem(NOTIFY_KEY, JSON.stringify(prefs));
  } catch {
    /* ignore */
  }
}

export function UserSettingsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const tc = useTranslations("common");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const fileRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<SettingsTab>("profile");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [imageDirty, setImageDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [notify, setNotify] = useState<NotifyPrefs>({
    product: true,
    community: true,
    email: false,
  });
  const [publicSuggest, setPublicSuggest] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [localePending, startLocaleTransition] = useTransition();
  const t = useTranslations("dialogs.settings");

  useEffect(() => {
    if (!open) return;
    setTab("profile");
    setError(null);
    setDeleteConfirm("");
    setImageDirty(false);
    setNotify(readNotifyPrefs());
    try {
      const raw = localStorage.getItem(LocalStorageKey.publicSuggest);
      setPublicSuggest(raw !== "0");
    } catch {
      setPublicSuggest(true);
    }

    let cancelled = false;
    setLoading(true);
    void getProfile().then((result) => {
      if (cancelled) return;
      setLoading(false);
      if (!result.success) {
        setError(t("errors.getProfile"));
        setName(session?.user?.name ?? "");
        setEmail(session?.user?.email ?? "");
        setImage(session?.user?.image ?? null);
        return;
      }
      setName(result.name ?? "");
      setEmail(result.email);
      setImage(result.image);
    });
    return () => {
      cancelled = true;
    };
  }, [open, session?.user?.email, session?.user?.image, session?.user?.name]);

  const nav: { id: SettingsTab; label: string; Icon: typeof User }[] = [
    { id: "profile", label: t("nav.profile"), Icon: User },
    { id: "notifications", label: t("nav.notifications"), Icon: Bell },
    { id: "preferences", label: t("nav.preferences"), Icon: Monitor },
    { id: "account", label: t("nav.account"), Icon: LogOut },
  ];

  const letter = (name.trim()[0] || email[0] || "U").toUpperCase();

  const pickLocale = (next: AppLocale) => {
    if (next === locale || localePending) return;
    startLocaleTransition(async () => {
      const res = await setAppLocale(next);
      if (res.ok) router.refresh();
    });
  };

  const onPickAvatar = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError(t("validation.enterName"));
      return;
    }
    void compressAvatarFile(file)
      .then((dataUrl) => {
        setImage(dataUrl);
        setImageDirty(true);
        setError(null);
      })
      .catch(() => {
        setError(t("errors.updateProfile"));
      });
  };

  const saveProfile = async () => {
    setSaving(true);
    setError(null);
    try {
      const result = await updateProfile({
        name,
        ...(imageDirty ? { image } : {}),
      });
      if (!result.success) {
        setError(t("errors.updateProfile"));
        return;
      }
      setImage(result.image);
      setImageDirty(false);
      await updateSession({
        name: result.name,
        image: result.image,
      });
      toast.success(t("saved"));
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  const saveNotifications = () => {
    writeNotifyPrefs(notify);
    toast.success(t("saved"));
  };

  const savePreferences = () => {
    try {
      localStorage.setItem(
        LocalStorageKey.publicSuggest,
        publicSuggest ? "1" : "0",
      );
    } catch {
      /* ignore */
    }
    toast.success(t("saved"));
  };

  const onDelete = async () => {
    setSaving(true);
    setError(null);
    try {
      const result = await deleteAccount({ confirm: deleteConfirm });
      if (!result.success) {
        setError(t("errors.deleteAccount"));
        return;
      }
      onOpenChange(false);
      await signOut({ callbackUrl: "/" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      showCloseButton
      contentClassName="flex h-[min(92dvh,40rem)] w-full max-w-none flex-col gap-0 overflow-hidden border-0 bg-background p-0 shadow-none md:h-[min(52dvh,35rem)] md:w-[min(96vw,52rem)] md:max-w-none md:rounded-3xl"
    >
        <ResponsiveModalTitle className="sr-only">{t("title")}</ResponsiveModalTitle>
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <aside className="flex shrink-0 flex-col gap-0.5 border-b border-border/40 bg-muted/30 p-3 dark:bg-muted/20 md:w-[12.5rem] md:border-b-0 md:p-3.5">
            <p className="hidden px-2.5 pb-0.5 text-[14px] font-normal tracking-tight text-foreground md:block">
              {t("title")}
            </p>
            <p className="hidden px-2.5 pb-2.5 text-[12px] text-muted-foreground md:block">
              {t("accountBilling")}
            </p>
            <div className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
              {nav.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] font-normal transition-colors md:gap-2.5",
                    tab === id
                      ? "bg-background text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                  )}
                  onClick={() => {
                    setTab(id);
                    setError(null);
                  }}
                >
                  <Icon className="size-5 shrink-0 stroke-[1.5]" />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>
          </aside>

          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3.5">
              {tab === "profile" ? (
                <div className="space-y-4">
                  <h3 className="text-[14px] font-normal tracking-tight text-foreground">
                    {t("nav.profile")}
                  </h3>
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/20"
                      onClick={() => fileRef.current?.click()}
                      aria-label={t("profilePicture")}
                    >
                      <StudioAvatar
                        letter={letter}
                        name={name}
                        src={image}
                        className="size-14 text-[16px]"
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-normal text-foreground">
                        {t("profilePicture")}
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">
                        {t("profilePictureHint")}
                      </p>
                    </div>
                    {image ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="gap-1.5 text-muted-foreground hover:text-destructive"
                        onClick={() => {
                          setImage(null);
                          setImageDirty(true);
                        }}
                      >
                        <Trash className="size-5 stroke-[1.5]" />
                        {t("removeAvatar")}
                      </Button>
                    ) : null}
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        onPickAvatar(e.target.files?.[0] ?? null)
                      }
                    />
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-[13px] font-normal text-foreground">
                      {t("displayName")}
                    </span>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={loading || saving}
                      placeholder={t("yourName")}
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-[13px] font-normal text-foreground">
                      {t("email")}
                    </span>
                    <Input value={email} disabled readOnly />
                  </label>
                </div>
              ) : null}

              {tab === "notifications" ? (
                <div className="space-y-4">
                  <h3 className="text-[14px] font-normal tracking-tight text-foreground">
                    {t("nav.notifications")}
                  </h3>
                  {(
                    [
                      {
                        key: "product" as const,
                        title: t("notifyProduct"),
                        hint: t("notifyProductHint"),
                      },
                      {
                        key: "community" as const,
                        title: t("notifyCommunity"),
                        hint: t("notifyCommunityHint"),
                      },
                      {
                        key: "email" as const,
                        title: t("notifyEmail"),
                        hint: t("notifyEmailHint"),
                      },
                    ] as const
                  ).map((row) => (
                    <div
                      key={row.key}
                      className="flex items-center justify-between gap-4 rounded-xl bg-muted/30 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-normal text-foreground">
                          {row.title}
                        </p>
                        <p className="mt-0.5 text-[12px] text-muted-foreground">
                          {row.hint}
                        </p>
                      </div>
                      <Switch
                        checked={notify[row.key]}
                        onCheckedChange={(checked) =>
                          setNotify((prev) => ({ ...prev, [row.key]: checked }))
                        }
                      />
                    </div>
                  ))}
                </div>
              ) : null}

              {tab === "preferences" ? (
                <div className="space-y-4">
                  <h3 className="text-[14px] font-normal tracking-tight text-foreground">
                    {t("nav.preferences")}
                  </h3>

                  <div className="flex items-center justify-between gap-4 rounded-xl bg-muted/40 px-4 py-3.5 dark:bg-muted/30">
                    <div className="min-w-0">
                      <p className="text-[13px] font-normal text-foreground">
                        {t("appearance")}
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">
                        {t("appearanceHint")}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      {isDark ? (
                        <Moon
                          className="size-5 stroke-[1.5] text-muted-foreground"
                          aria-hidden
                        />
                      ) : (
                        <Sun
                          className="size-5 stroke-[1.5] text-muted-foreground"
                          aria-hidden
                        />
                      )}
                      <Switch
                        checked={isDark}
                        onCheckedChange={(checked) =>
                          setTheme(checked ? "dark" : "light")
                        }
                        aria-label={t("appearance")}
                      />
                    </div>
                  </div>

                  <div className="space-y-3 rounded-xl bg-muted/40 px-4 py-3.5 dark:bg-muted/30">
                    <div className="flex items-start gap-2.5">
                      <Languages className="mt-0.5 size-5 shrink-0 stroke-[1.5] text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-[13px] font-normal text-foreground">
                          {t("language")}
                        </p>
                        <p className="mt-0.5 text-[12px] text-muted-foreground">
                          {t("languageHint")}
                        </p>
                      </div>
                    </div>
                    <div
                      className={cn(sidebarSegmented, "bg-muted/50 dark:bg-muted/40")}
                      role="group"
                      aria-label={t("language")}
                    >
                      {locales.map((code) => (
                        <button
                          key={code}
                          type="button"
                          disabled={localePending}
                          className={cn(
                            sidebarSegmentedItem,
                            locale === code
                              ? sidebarSegmentedItemActive
                              : sidebarSegmentedItemIdle,
                          )}
                          onClick={() => pickLocale(code)}
                        >
                          {tc(`languages.${code}`)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-xl bg-muted/40 px-4 py-3.5 dark:bg-muted/30">
                    <div className="min-w-0">
                      <p className="text-[13px] font-normal text-foreground">
                        {t("publicSuggest")}
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">
                        {t("publicSuggestHint")}
                      </p>
                    </div>
                    <Switch
                      checked={publicSuggest}
                      onCheckedChange={setPublicSuggest}
                      aria-label={t("publicSuggestAria")}
                    />
                  </div>
                </div>
              ) : null}

              {tab === "account" ? (
                <div className="space-y-4">
                  <h3 className="text-[14px] font-normal tracking-tight text-foreground">
                    {t("nav.account")}
                  </h3>

                  <div className="flex items-center justify-between gap-4 rounded-xl bg-muted/30 px-3.5 py-3">
                    <div>
                      <p className="text-[13px] font-normal text-foreground">
                        {t("signOut")}
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">
                        {t("signOutHint")}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="gap-1.5"
                      onClick={() => signOut({ callbackUrl: "/" })}
                    >
                      <LogOut className="size-5 stroke-[1.5]" />
                      {t("signOut")}
                    </Button>
                  </div>

                  <div className="space-y-2.5 rounded-xl bg-muted/30 px-3.5 py-3">
                    <p className="text-[13px] font-normal text-foreground">
                      {t("deleteAccount")}
                    </p>
                    <p className="text-[12px] text-muted-foreground">
                      {t("deleteAccountHint")}
                    </p>
                    <Input
                      value={deleteConfirm}
                      onChange={(e) => setDeleteConfirm(e.target.value)}
                      placeholder={t("deletePlaceholder")}
                      aria-label={t("typeDelete")}
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={
                        saving ||
                        deleteConfirm.trim().toUpperCase() !== "DELETE"
                      }
                      onClick={() => void onDelete()}
                    >
                      {t("deleteAccount")}
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 bg-muted/20 px-5 py-2.5 dark:bg-muted/15">
              <p className="min-w-0 truncate text-[12px] text-destructive">
                {error ?? ""}
              </p>
              <div className="flex shrink-0 gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onOpenChange(false)}
                >
                  {t("cancel")}
                </Button>
                {tab === "profile" ? (
                  <Button
                    type="button"
                    size="sm"
                    disabled={loading || saving}
                    onClick={() => void saveProfile()}
                  >
                    {t("save")}
                  </Button>
                ) : null}
                {tab === "notifications" ? (
                  <Button type="button" size="sm" onClick={saveNotifications}>
                    {t("save")}
                  </Button>
                ) : null}
                {tab === "preferences" ? (
                  <Button type="button" size="sm" onClick={savePreferences}>
                    {t("save")}
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
    </ResponsiveModal>
  );
}
