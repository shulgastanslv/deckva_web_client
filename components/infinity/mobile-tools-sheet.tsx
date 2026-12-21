"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { InsertTools } from "@/components/infinity/insert-tools";
import { ArrowUpRightIcon as ArrowUpRight } from "@/components/icons/arrow-up-right";
import { AudioLinesIcon as AudioLines } from "@/components/icons/audio-lines";
import { CircleIcon as Circle } from "@/components/icons/circle";
import { FileVideoIcon as FileVideo } from "@/components/icons/file-video";
import { HandIcon as Hand } from "@/components/icons/hand";
import { HashIcon as Hash } from "@/components/icons/hash";
import { ImagePlusIcon as ImagePlus } from "@/components/icons/image-plus";
import { ImagePlayIcon as ImagePlay } from "@/components/icons/image-play";
import { ImageUpIcon as ImageUp } from "@/components/icons/image-up";
import { LockIcon as Lock } from "@/components/icons/lock";
import { MenuIcon as Menu } from "@/components/icons/menu";
import { MinusIcon as Minus } from "@/components/icons/minus";
import { MousePointerIcon as MousePointer } from "@/components/icons/mouse-pointer";
import { PencilIcon as Pencil } from "@/components/icons/pencil";
import { SquareIcon as Square } from "@/components/icons/square";
import { StarIcon as Star } from "@/components/icons/star";
import { TriangleIcon as Triangle } from "@/components/icons/triangle";
import { TypeIcon as Type } from "@/components/icons/type";
import { UnlockIcon as Unlock } from "@/components/icons/unlock";
import {
  infinityChromeIcon,
  infinityChromeSize,
} from "@/components/infinity/chrome-ui";
import { isShapeTool, type InfinityTool } from "@/lib/infinity/types";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

const toolBtn = cn(
  "shrink-0 rounded-md text-foreground hover:bg-muted/50",
  infinityChromeSize,
);

function activeClass(active: boolean) {
  return active
    ? "bg-foreground text-background hover:bg-foreground hover:text-background"
    : undefined;
}

export function InfinityMobileTools({
  open,
  onOpenChange,
  tool,
  pinned,
  onSelectTool,
  onTogglePin,
  onUploadImage,
  onUploadVideo,
  onUploadAudio,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tool: InfinityTool;
  pinned: boolean;
  onSelectTool: (tool: InfinityTool) => void;
  onTogglePin: () => void;
  onUploadImage: () => void;
  onUploadVideo: () => void;
  onUploadAudio: () => void;
}) {
  const t = useTranslations("infinity.toolbar");
  const PinIcon = pinned ? Lock : Unlock;
  const shapeActive = isShapeTool(tool);

  const pick = (next: InfinityTool) => {
    onSelectTool(next);
    onOpenChange(false);
  };

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 flex justify-start px-3 md:hidden">
        <div className="pointer-events-auto flex items-center gap-1 rounded-md bg-background p-1.5 text-foreground">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={t("select")}
            aria-pressed={tool === "select"}
            className={cn(toolBtn, activeClass(tool === "select"))}
            onClick={() => onSelectTool("select")}
          >
            <MousePointer className={infinityChromeIcon} />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={t("hand")}
            aria-pressed={tool === "hand"}
            className={cn(toolBtn, activeClass(tool === "hand"))}
            onClick={() => onSelectTool("hand")}
          >
            <Hand className={infinityChromeIcon} />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={t("tools")}
            className={toolBtn}
            onClick={() => onOpenChange(true)}
          >
            <Menu className={infinityChromeIcon} />
          </Button>
        </div>
      </div>

      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="inset-x-0 bottom-0 h-[min(82dvh,100%)] w-full max-w-none rounded-t-3xl rounded-b-none border-x-0 border-b-0 p-0 md:hidden"
        >
          <SheetHeader className="shrink-0 px-4 pt-1 pb-2 text-left">
            <SheetTitle className="text-[15px] font-normal">{t("tools")}</SheetTitle>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="grid grid-cols-2 gap-2">
              <ToolRow
                label={t("select")}
                active={tool === "select"}
                onClick={() => pick("select")}
              >
                <MousePointer className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("hand")}
                active={tool === "hand"}
                onClick={() => pick("hand")}
              >
                <Hand className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("frame")}
                active={tool === "frame"}
                onClick={() => pick("frame")}
              >
                <Hash className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("text")}
                active={tool === "text"}
                onClick={() => pick("text")}
              >
                <Type className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("pen")}
                active={tool === "pen"}
                onClick={() => pick("pen")}
              >
                <Pencil className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={pinned ? t("unpin") : t("pin")}
                active={pinned}
                onClick={() => {
                  onTogglePin();
                  onOpenChange(false);
                }}
              >
                <PinIcon className={infinityChromeIcon} />
              </ToolRow>
            </div>

            <p className="mt-4 mb-2 px-1 text-[13px] text-muted-foreground">
              {t("rect")}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <ToolRow
                label={t("rectangle")}
                active={tool === "rect"}
                onClick={() => pick("rect")}
              >
                <Square className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("line")}
                active={tool === "line"}
                onClick={() => pick("line")}
              >
                <Minus className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("arrow")}
                active={tool === "arrow"}
                onClick={() => pick("arrow")}
              >
                <ArrowUpRight className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("ellipse")}
                active={tool === "ellipse"}
                onClick={() => pick("ellipse")}
              >
                <Circle className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("polygon")}
                active={tool === "polygon"}
                onClick={() => pick("polygon")}
              >
                <Triangle className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("star")}
                active={tool === "star"}
                onClick={() => pick("star")}
              >
                <Star className={infinityChromeIcon} />
              </ToolRow>
            </div>

            <p className="mt-4 mb-2 px-1 text-[13px] text-muted-foreground">
              {t("image")}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <ToolRow
                label={t("uploadImage")}
                onClick={() => {
                  onUploadImage();
                  onOpenChange(false);
                }}
              >
                <ImageUp className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("uploadVideo")}
                onClick={() => {
                  onUploadVideo();
                  onOpenChange(false);
                }}
              >
                <FileVideo className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("uploadAudio")}
                onClick={() => {
                  onUploadAudio();
                  onOpenChange(false);
                }}
              >
                <AudioLines className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("aiImage")}
                onClick={() => {
                  useInfinityStore.getState().requestChatWithSlash("image");
                  onOpenChange(false);
                }}
              >
                <ImagePlus className={infinityChromeIcon} />
              </ToolRow>
              <ToolRow
                label={t("aiVideo")}
                onClick={() => {
                  useInfinityStore.getState().requestChatWithSlash("video");
                  onOpenChange(false);
                }}
              >
                <ImagePlay className={infinityChromeIcon} />
              </ToolRow>
              <div
                className={cn(
                  "flex min-h-12 items-center rounded-md bg-muted/35 px-2",
                  shapeActive && "bg-muted/50",
                )}
              >
                <InsertTools
                  toolBtn="h-10 w-full justify-start gap-2 rounded-md px-2"
                  menuIconClass={infinityChromeIcon}
                />
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

function ToolRow({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex min-h-12 items-center gap-2.5 rounded-md px-3 text-left text-[14px] font-normal",
        active
          ? "bg-foreground text-background"
          : "bg-muted/35 text-foreground hover:bg-muted/55",
      )}
    >
      {children}
      <span className="min-w-0 truncate">{label}</span>
    </button>
  );
}
