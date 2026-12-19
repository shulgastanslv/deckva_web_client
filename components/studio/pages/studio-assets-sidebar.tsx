"use client";

import type { Dispatch, SetStateAction } from "react";
import { useTranslations } from "next-intl";

import type { MediaFolderListItem } from "@/actions/assets";
import { FolderIcon as Folder } from "@/components/icons/folder";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { ShapesIcon as Shapes } from "@/components/icons/shapes";
import { StarIcon as Star } from "@/components/icons/star";
import { UserIcon as User } from "@/components/icons/user";
import {
  gammaMobileControls,
  gammaMobileTitle,
  gammaSectionLabel,
  gammaSideNav,
  gammaSideNavItem,
  gammaSideTitle,
} from "@/components/studio/ui/gamma-page-shell";
import { Button } from "@/components/ui/button";
import { controlSize } from "@/components/ui/control";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import type { MediaNav } from "@/components/studio/pages/studio-assets-model";

type FolderChromeProps = {
  signedIn: boolean;
  folders: MediaFolderListItem[];
  folderId: string | null;
  setFolderId: (id: string | null) => void;
  creatingFolder: boolean;
  setCreatingFolder: Dispatch<SetStateAction<boolean>>;
  folderDraft: string;
  setFolderDraft: Dispatch<SetStateAction<string>>;
  folderBusy: boolean;
  submitCreateFolder: () => Promise<void>;
  renameFolder: (id: string) => Promise<void>;
  removeFolder: (id: string) => Promise<void>;
};

export function StudioAssetsMobileBar({
  nav,
  setNav,
  folderId,
  setFolderId,
  folders,
}: {
  nav: MediaNav;
  setNav: (value: MediaNav) => void;
  folderId: string | null;
  setFolderId: (id: string | null) => void;
  folders: MediaFolderListItem[];
}) {
  const t = useTranslations("studio.assets");
  const navItems: { id: MediaNav; label: string }[] = [
    { id: "mine", label: t("nav.mine") },
    { id: "all", label: t("nav.all") },
    { id: "graphics", label: t("nav.graphics") },
    { id: "favorites", label: t("nav.favorites") },
  ];

  return (
    <div>
      <h1 className={gammaMobileTitle}>{t("libraryTitle")}</h1>
      <div className={gammaMobileControls}>
        <Select
          value={nav}
          onValueChange={(value) => setNav(value as MediaNav)}
        >
          <SelectTrigger className="min-w-0 flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-2xl">
            {navItems.map(({ id, label }) => (
              <SelectItem key={id} value={id}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={folderId ?? "__all__"}
          onValueChange={(value) =>
            setFolderId(value === "__all__" ? null : value)
          }
        >
          <SelectTrigger className="w-[9.5rem] shrink-0">
            <SelectValue placeholder={t("folders")} />
          </SelectTrigger>
          <SelectContent className="rounded-2xl">
            <SelectItem value="__all__">{t("allFolders")}</SelectItem>
            {folders.map((folder) => (
              <SelectItem key={folder.id} value={folder.id}>
                {folder.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export function StudioAssetsSidebar({
  nav,
  setNav,
  ...folderProps
}: FolderChromeProps & {
  nav: MediaNav;
  setNav: (value: MediaNav) => void;
}) {
  const t = useTranslations("studio.assets");
  const tc = useTranslations("common");
  const {
    signedIn,
    folders,
    folderId,
    setFolderId,
    creatingFolder,
    setCreatingFolder,
    folderDraft,
    setFolderDraft,
    folderBusy,
    submitCreateFolder,
    renameFolder,
    removeFolder,
  } = folderProps;
  const navItems: { id: MediaNav; label: string; icon: typeof User }[] = [
    { id: "mine", label: t("nav.mine"), icon: User },
    { id: "all", label: t("nav.all"), icon: Layers },
    { id: "graphics", label: t("nav.graphics"), icon: Shapes },
    { id: "favorites", label: t("nav.favorites"), icon: Star },
  ];

  return (
    <>
      <h1 className={gammaSideTitle}>{t("libraryTitle")}</h1>
      <nav className={gammaSideNav}>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={gammaSideNavItem(nav === id)}
            onClick={() => setNav(id)}
          >
            <Icon className="size-5 shrink-0 stroke-[1.5]" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-6 flex items-center justify-between gap-2 px-2">
        <p className={gammaSectionLabel}>{t("folders")}</p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="rounded-md px-1.5 py-1 text-[12px] text-muted-foreground hover:bg-muted/40 hover:text-foreground"
            onClick={() => setFolderId(null)}
          >
            {t("allFolders")}
          </button>
          <button
            type="button"
            aria-label={t("createFolder")}
            disabled={!signedIn}
            className={cn(
              controlSize,
              "inline-flex items-center justify-center rounded-md text-muted-foreground hover:bg-muted/40 hover:text-foreground disabled:opacity-40",
            )}
            onClick={() => {
              setCreatingFolder(true);
              setFolderDraft("");
            }}
          >
            <Plus className="size-4 stroke-[1.5]" />
          </button>
        </div>
      </div>

      {creatingFolder ? (
        <form
          className="mt-2 space-y-2 px-1"
          onSubmit={(e) => {
            e.preventDefault();
            void submitCreateFolder();
          }}
        >
          <Input
            value={folderDraft}
            onChange={(e) => setFolderDraft(e.target.value)}
            placeholder={t("folderNamePlaceholder")}
            autoFocus
            disabled={folderBusy}
          />
          <div className="flex gap-2">
            <Button
              type="submit"
              size="sm"
              disabled={folderBusy || !folderDraft.trim()}
            >
              {t("createFolder")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={folderBusy}
              onClick={() => {
                setCreatingFolder(false);
                setFolderDraft("");
              }}
            >
              {tc("cancel")}
            </Button>
          </div>
        </form>
      ) : null}

      {folders.length === 0 && !creatingFolder ? (
        <div className="mt-2 flex flex-col items-center gap-2 rounded-md bg-muted/30 px-3 py-5 text-center">
          <Folder className="size-6 stroke-[1.5] text-muted-foreground" />
          <p className="text-[12px] text-muted-foreground">
            {t("foldersEmpty")}
          </p>
          <Button
            type="button"
            variant="secondary"
            disabled={!signedIn}
            onClick={() => {
              setCreatingFolder(true);
              setFolderDraft("");
            }}
          >
            {t("createFolder")}
          </Button>
        </div>
      ) : (
        <ul className="mt-2 space-y-0.5">
          {folders.map((folder) => (
            <li key={folder.id} className="group flex items-center gap-0.5">
              <button
                type="button"
                className={cn(
                  gammaSideNavItem(folderId === folder.id),
                  "min-w-0 flex-1",
                )}
                onClick={() => setFolderId(folder.id)}
              >
                <Folder className="size-5 shrink-0 stroke-[1.5]" />
                <span className="min-w-0 flex-1 truncate text-left">
                  {folder.name}
                </span>
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  {folder.assetCount}
                </span>
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={t("renameFolder")}
                    className={cn(
                      controlSize,
                      "inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 hover:bg-muted/40 hover:text-foreground group-hover:opacity-100 data-[state=open]:opacity-100",
                    )}
                  >
                    <MoreHorizontal className="size-4 stroke-[1.5]" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="min-w-40 rounded-md p-1.5"
                >
                  <DropdownMenuItem
                    className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                    onSelect={() => void renameFolder(folder.id)}
                  >
                    {t("renameFolder")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal text-destructive focus:bg-muted/50 focus:text-destructive"
                    onSelect={() => void removeFolder(folder.id)}
                  >
                    {t("deleteFolder")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
