"use client";

import type { Dispatch, RefObject, SetStateAction } from "react";
import { signOut } from "next-auth/react";
import { useTranslations } from "next-intl";

import type { NotifyPrefs } from "@/schemas/storage";
import { LanguagesIcon as Languages } from "@/components/icons/languages";
import { LogOutIcon as LogOut } from "@/components/icons/log-out";
import { MoonIcon as Moon } from "@/components/icons/moon";
import { SunIcon as Sun } from "@/components/icons/sun";
import { TrashIcon as Trash } from "@/components/icons/trash";
import {
  sidebarSegmented,
  sidebarSegmentedItem,
  sidebarSegmentedItemActive,
  sidebarSegmentedItemIdle,
} from "@/components/studio/ui/sidebar-ui";
import { StudioAvatar } from "@/components/studio/ui/studio-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { locales, type AppLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function SettingsProfileTab({
  letter,
  name,
  email,
  image,
  fileRef,
  loading,
  saving,
  onPickAvatar,
  setName,
  setImage,
  setImageDirty,
}: {
  letter: string;
  name: string;
  email: string;
  image: string | null;
  fileRef: RefObject<HTMLInputElement | null>;
  loading: boolean;
  saving: boolean;
  onPickAvatar: (file: File | null) => void;
  setName: Dispatch<SetStateAction<string>>;
  setImage: Dispatch<SetStateAction<string | null>>;
  setImageDirty: Dispatch<SetStateAction<boolean>>;
}) {
  const t = useTranslations("dialogs.settings");

  return (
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
  );
}

export function SettingsNotificationsTab({
  notify,
  setNotify,
}: {
  notify: NotifyPrefs;
  setNotify: Dispatch<SetStateAction<NotifyPrefs>>;
}) {
  const t = useTranslations("dialogs.settings");

  return (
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
  );
}

export function SettingsPreferencesTab({
  isDark,
  setTheme,
  locale,
  localePending,
  pickLocale,
  publicSuggest,
  setPublicSuggest,
}: {
  isDark: boolean;
  setTheme: (theme: string) => void;
  locale: AppLocale;
  localePending: boolean;
  pickLocale: (next: AppLocale) => void;
  publicSuggest: boolean;
  setPublicSuggest: Dispatch<SetStateAction<boolean>>;
}) {
  const t = useTranslations("dialogs.settings");
  const tc = useTranslations("common");

  return (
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
  );
}

export function SettingsAccountTab({
  deleteConfirm,
  setDeleteConfirm,
  saving,
  onDelete,
}: {
  deleteConfirm: string;
  setDeleteConfirm: Dispatch<SetStateAction<string>>;
  saving: boolean;
  onDelete: () => void;
}) {
  const t = useTranslations("dialogs.settings");

  return (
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
  );
}
