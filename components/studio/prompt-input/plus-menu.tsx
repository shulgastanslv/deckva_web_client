"use client";

import { useRouter } from "next/navigation";

import type { MediaAssetListItem } from "@/actions/assets";
import { type BrandKitListItem } from "@/actions/brand-kit";
import { BrandIcon } from "@/components/studio/brand-icon";
import { StudioPromptStylesDropdown } from "@/components/studio/studio-prompt-styles-dropdown";
import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { CheckIcon as Check } from "@/components/icons/check";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { PaperclipIcon as Paperclip } from "@/components/icons/paperclip";
import { PlugIcon as Plug } from "@/components/icons/plug";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { ShapesIcon as Shapes } from "@/components/icons/shapes";
import { SwatchBookIcon as SwatchBook } from "@/components/icons/swatch-book";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import { useInfinityStore } from "@/store/useInfinityStore";

import type { AttachedAsset } from "./types";

export function PromptPlusMenu({
  plusOpen,
  onPlusOpenChange,
  busy,
  tPrompt,
  tConnectors,
  openAttachFiles,
  libraryLoaded,
  libraryLoading,
  libraryAssets,
  attached,
  loadLibraryAssets,
  attachLibraryAsset,
  brandKitsLoaded,
  brandKitsLoading,
  brandKits,
  brandKitId,
  brandKitName,
  loadBrandKits,
  activeCommandId,
  selectedStyleName,
  pickStyleCommand,
  openSkillCreator,
}: {
  plusOpen: boolean;
  onPlusOpenChange: (open: boolean) => void;
  busy: boolean;
  tPrompt: (key: string) => string;
  tConnectors: (key: string) => string;
  openAttachFiles: () => void;
  libraryLoaded: boolean;
  libraryLoading: boolean;
  libraryAssets: MediaAssetListItem[];
  attached: AttachedAsset[];
  loadLibraryAssets: () => void;
  attachLibraryAsset: (asset: MediaAssetListItem) => void;
  brandKitsLoaded: boolean;
  brandKitsLoading: boolean;
  brandKits: BrandKitListItem[];
  brandKitId: string | null;
  brandKitName: string | null;
  loadBrandKits: () => void;
  activeCommandId: string | null;
  selectedStyleName: string | null;
  pickStyleCommand: (command: ChatCommand) => void;
  openSkillCreator: () => void;
}) {
  const router = useRouter();

  return (
    <DropdownMenu open={plusOpen} onOpenChange={onPlusOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="shrink-0 rounded-full text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          aria-label={tPrompt("add")}
          disabled={busy}
        >
          <Plus className="size-5 stroke-[1.5]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        side="top"
        sideOffset={8}
        className="w-56 rounded-2xl p-1.5"
      >
        <DropdownMenuItem
          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
          onSelect={openAttachFiles}
        >
          <Paperclip className="size-5 stroke-[1.5] text-muted-foreground" />
          {tPrompt("addFiles")}
        </DropdownMenuItem>
        <DropdownMenuSub
          onOpenChange={(open) => {
            if (open && !libraryLoaded) void loadLibraryAssets();
          }}
        >
          <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 data-[state=open]:bg-muted/50">
            <Shapes className="size-5 stroke-[1.5] text-muted-foreground" />
            {tPrompt("addAssets")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={6}
            className="w-64 overflow-hidden rounded-2xl p-1.5"
          >
            <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] font-normal uppercase tracking-wide text-muted-foreground">
              {tPrompt("recentAssets")}
            </DropdownMenuLabel>
            {libraryLoading && !libraryLoaded ? (
              <div className="flex items-center justify-center gap-2 px-2.5 py-6 text-[13px] text-muted-foreground">
                <Loader2 className="size-4 animate-spin stroke-[1.5]" />
              </div>
            ) : libraryAssets.length === 0 ? (
              <p className="px-2.5 py-3 text-[13px] leading-relaxed text-muted-foreground">
                {tPrompt("noRecentAssets")}
              </p>
            ) : (
              <div className="max-h-64 overflow-y-auto overscroll-contain">
                {libraryAssets.map((asset) => {
                  const selected = attached.some(
                    (row) => row.assetId === asset.id,
                  );
                  return (
                    <DropdownMenuItem
                      key={asset.id}
                      className="cursor-pointer gap-2.5 rounded-md px-2 py-2"
                      disabled={selected || busy}
                      onSelect={(event) => {
                        event.preventDefault();
                        attachLibraryAsset(asset);
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.dataUrl}
                        alt=""
                        className="size-9 shrink-0 rounded-md object-cover bg-muted/40"
                        draggable={false}
                      />
                      <span className="min-w-0 flex-1 truncate text-[13px] font-normal">
                        {asset.name}
                      </span>
                    </DropdownMenuItem>
                  );
                })}
              </div>
            )}
            <DropdownMenuSeparator className="my-1.5" />
            <DropdownMenuItem
              className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
              onSelect={() => {
                router.push("/studio/assets");
              }}
            >
              <Shapes className="size-5 stroke-[1.5] text-muted-foreground" />
              {tPrompt("viewAllAssets")}
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub
          onOpenChange={(open) => {
            if (open && !brandKitsLoaded) void loadBrandKits();
          }}
        >
          <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 data-[state=open]:bg-muted/50">
            <SwatchBook className="size-5 stroke-[1.5] text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate">
              {tPrompt("applyBrandKit")}
            </span>
            {brandKitName ? (
              <span className="max-w-[5.5rem] truncate text-[11px] text-muted-foreground">
                {brandKitName}
              </span>
            ) : null}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={6}
            className="w-56 overflow-hidden rounded-2xl p-1.5"
          >
            <DropdownMenuItem
              className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
              onSelect={() => {
                useInfinityStore.getState().setBrandKit(null, null);
              }}
            >
              <span className="flex size-4 shrink-0 items-center justify-center">
                {!brandKitId ? (
                  <Check className="size-3.5 stroke-[1.5]" />
                ) : null}
              </span>
              {tPrompt("brandKitNone")}
            </DropdownMenuItem>
            {brandKitsLoading && !brandKitsLoaded ? (
              <div className="flex items-center justify-center gap-2 px-2.5 py-6 text-[13px] text-muted-foreground">
                <Loader2 className="size-4 animate-spin stroke-[1.5]" />
              </div>
            ) : brandKits.length === 0 ? (
              <p className="px-2.5 py-3 text-[13px] leading-relaxed text-muted-foreground">
                {tPrompt("noBrandKits")}
              </p>
            ) : (
              brandKits.map((brand) => {
                const selected = brandKitId === brand.id;
                return (
                  <DropdownMenuItem
                    key={brand.id}
                    className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
                    onSelect={() => {
                      useInfinityStore
                        .getState()
                        .setBrandKit(brand.id, brand.name);
                    }}
                  >
                    <span className="flex size-4 shrink-0 items-center justify-center">
                      {selected ? (
                        <Check className="size-3.5 stroke-[1.5]" />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-normal">
                      {brand.name}
                    </span>
                  </DropdownMenuItem>
                );
              })
            )}
            <DropdownMenuSeparator className="my-1.5" />
            <DropdownMenuItem
              className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
              onSelect={() => {
                router.push("/studio/brand-kit");
              }}
            >
              <SwatchBook className="size-5 stroke-[1.5] text-muted-foreground" />
              {tPrompt("manageBrandKit")}
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 data-[state=open]:bg-muted/50">
            <BookOpen className="size-5 stroke-[1.5] text-muted-foreground" />
            {tPrompt("skills")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={6}
            className="w-auto overflow-hidden rounded-2xl p-0"
            onPointerDownCapture={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <StudioPromptStylesDropdown
              activeCommandId={activeCommandId}
              activeStyleName={selectedStyleName}
              onPick={pickStyleCommand}
              onCreate={() => {
                void openSkillCreator();
              }}
            />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 data-[state=open]:bg-muted/50">
            <Plug className="size-5 stroke-[1.5] text-muted-foreground" />
            {tPrompt("connectors")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-52 rounded-2xl p-1.5">
            <DropdownMenuItem
              className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
              onSelect={() => {
                window.location.href =
                  "/api/connectors/google-drive/connect";
              }}
            >
              <BrandIcon brand="googledrive" className="size-5" />
              <span className="flex-1 truncate">
                {tConnectors("items.google-drive.label")}
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
              onSelect={() => {
                window.location.href =
                  "/api/connectors/pinterest/connect";
              }}
            >
              <BrandIcon brand="pinterest" className="size-5" />
              <span className="flex-1 truncate">
                {tConnectors("items.pinterest.label")}
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
              onSelect={() => {
                router.push("/studio/connections");
              }}
            >
              <Plug className="size-5 stroke-[1.5] text-muted-foreground" />
              {tPrompt("manageConnectors")}
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
