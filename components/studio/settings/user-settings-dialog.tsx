"use client";

import { useEffect, useRef, useState, useTransition, type Dispatch, type SetStateAction } from "react";
import { useController, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signOut, useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  deleteAccount,
  updateProfile,
} from "@/actions/user";
import {
  useInvalidateStudioQueries,
  useProfileQuery,
} from "@/lib/studio/query-hooks";
import {
  browserLocalStorage,
  readStorageFlag,
  writeStorageFlag,
} from "@/lib/storage/read";
import type { NotifyPrefs } from "@/schemas/storage";
import { profileNameSchema, type ProfileNameValues } from "@/schemas/forms";
import { BellIcon as Bell } from "@/components/icons/bell";
import { LogOutIcon as LogOut } from "@/components/icons/log-out";
import { MonitorIcon as Monitor } from "@/components/icons/monitor";
import { UserIcon as User } from "@/components/icons/user";
import { Button } from "@/components/ui/button";
import {
  ResponsiveModal,
  ResponsiveModalTitle,
} from "@/components/ui/responsive-modal";
import { compressAvatarFile } from "@/lib/studio/compress-avatar";
import { setAppLocale } from "@/lib/i18n/set-locale";
import { type AppLocale } from "@/lib/i18n/config";
import { LocalStorageKey } from "@/lib/keys";
import { cn } from "@/lib/utils";

import {
  readNotifyPrefs,
  writeNotifyPrefs,
  type SettingsTab,
} from "@/components/studio/settings/user-settings-prefs";
import {
  SettingsAccountTab,
  SettingsNotificationsTab,
  SettingsPreferencesTab,
  SettingsProfileTab,
} from "@/components/studio/settings/user-settings-tabs";

export function UserSettingsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const fileRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<SettingsTab>("profile");
  const nameForm = useForm<ProfileNameValues>({
    resolver: zodResolver(profileNameSchema),
    defaultValues: { name: "" },
  });
  const nameField = useController({ name: "name", control: nameForm.control });
  const name = nameField.field.value;
  const setName: Dispatch<SetStateAction<string>> = (value) => {
    const next =
      typeof value === "function" ? value(nameField.field.value) : value;
    nameField.field.onChange(next);
  };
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
  const profileQuery = useProfileQuery(open);
  const invalidate = useInvalidateStudioQueries();

  useEffect(() => {
    if (!open) return;
    setTab("profile");
    setError(null);
    setDeleteConfirm("");
    setImageDirty(false);
    setNotify(readNotifyPrefs());
    setPublicSuggest(
      readStorageFlag(
        browserLocalStorage(),
        LocalStorageKey.publicSuggest,
        true,
      ),
    );
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setLoading(profileQuery.isLoading);
    if (profileQuery.isError) {
      setError(t("errors.getProfile"));
      nameForm.reset({ name: session?.user?.name ?? "" });
      setEmail(session?.user?.email ?? "");
      setImage(session?.user?.image ?? null);
      return;
    }
    if (!profileQuery.data) return;
    nameForm.reset({ name: profileQuery.data.name ?? "" });
    setEmail(profileQuery.data.email);
    setImage(profileQuery.data.image);
  }, [
    open,
    profileQuery.data,
    profileQuery.isError,
    profileQuery.isLoading,
    session?.user?.email,
    session?.user?.image,
    session?.user?.name,
    t,
    nameForm,
  ]);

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
      const parsed = profileNameSchema.safeParse({ name });
      if (!parsed.success) {
        setError(t("errors.updateProfile"));
        return;
      }
      const result = await updateProfile({
        name: parsed.data.name,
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
      void invalidate.profile();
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
    writeStorageFlag(
      browserLocalStorage(),
      LocalStorageKey.publicSuggest,
      publicSuggest,
    );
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
                <SettingsProfileTab
                  letter={letter}
                  name={name}
                  email={email}
                  image={image}
                  fileRef={fileRef}
                  loading={loading}
                  saving={saving}
                  onPickAvatar={onPickAvatar}
                  setName={setName}
                  setImage={setImage}
                  setImageDirty={setImageDirty}
                />
              ) : null}

              {tab === "notifications" ? (
                <SettingsNotificationsTab
                  notify={notify}
                  setNotify={setNotify}
                />
              ) : null}

              {tab === "preferences" ? (
                <SettingsPreferencesTab
                  isDark={isDark}
                  setTheme={setTheme}
                  locale={locale}
                  localePending={localePending}
                  pickLocale={pickLocale}
                  publicSuggest={publicSuggest}
                  setPublicSuggest={setPublicSuggest}
                />
              ) : null}

              {tab === "account" ? (
                <SettingsAccountTab
                  deleteConfirm={deleteConfirm}
                  setDeleteConfirm={setDeleteConfirm}
                  saving={saving}
                  onDelete={onDelete}
                />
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
