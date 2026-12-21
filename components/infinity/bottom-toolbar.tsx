"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CanvasImagesMenuItems } from "@/components/infinity/canvas-images-menu";
import { InsertTools } from "@/components/infinity/insert-tools";
import { InfinityMobileTools } from "@/components/infinity/mobile-tools-sheet";
import { placeImageFilesOnCanvas } from "@/lib/infinity/place-image-files";
import { Kbd } from "@/components/ui/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useInfinityManager } from "@/context/infinity-canvas";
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
import { MinusIcon as Minus } from "@/components/icons/minus";
import { MousePointerIcon as MousePointer } from "@/components/icons/mouse-pointer";
import { PencilIcon as Pencil } from "@/components/icons/pencil";
import { SquareIcon as Square } from "@/components/icons/square";
import { StarIcon as Star } from "@/components/icons/star";
import { TriangleIcon as Triangle } from "@/components/icons/triangle";
import { TypeIcon as Type } from "@/components/icons/type";
import { UnlockIcon as Unlock } from "@/components/icons/unlock";
import {
  infinityChromeGap,
  infinityChromeIcon,
  infinityChromeShellPad,
  infinityChromeSize,
} from "@/components/infinity/chrome-ui";
import { isShapeTool, type InfinityTool } from "@/lib/infinity/types";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

const menuIconClass = infinityChromeIcon;

const shell = cn(
  "pointer-events-auto flex max-w-[calc(100vw-1.5rem)] items-center overflow-x-auto overscroll-x-contain rounded-md border-0 bg-background text-foreground shadow-sm dark:shadow-none",
  infinityChromeGap,
  infinityChromeShellPad,
);

const toolBtn = cn(
  "shrink-0 rounded-md text-foreground hover:bg-muted/50 data-[state=open]:bg-muted/50 [&[aria-pressed=true]]:hover:bg-foreground [&[aria-pressed=true]]:data-[state=open]:bg-foreground [&[aria-pressed=true]]:data-[state=open]:text-background",
  infinityChromeSize,
);

function activeClass(active: boolean) {
  return active
    ? "bg-foreground text-background hover:bg-foreground hover:text-background"
    : undefined;
}

export function InfinityBottomToolbar() {
  const t = useTranslations("infinity.toolbar");
  const tool = useInfinityStore((s) => s.tool);
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const manager = useInfinityManager();
  const imageRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLInputElement>(null);
  const [pinned, setPinned] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);

  useEffect(() => {
    setPinned(Boolean(manager?.isActiveObjectLocked()));
  }, [manager, selectionKind]);

  const setTool = (next: InfinityTool) => {
    if (next === "pen") {
      manager?.setBrush(useInfinityStore.getState().brush);
    }
    manager?.setTool(next);
    useInfinityStore.getState().setTool(next);
  };

  const placePoint = () => {
    const vp = manager!.getViewport();
    return {
      left: (-vp.panX + 160) / vp.zoom,
      top: (-vp.panY + 160) / vp.zoom,
    };
  };

  const readDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("read failed"));
      };
      reader.onerror = () => reject(reader.error ?? new Error("read failed"));
      reader.readAsDataURL(file);
    });

  const placeImage = async (files: FileList | null) => {
    if (!files?.length || !manager) return;
    try {
      const placed = await placeImageFilesOnCanvas(manager, files, placePoint());
      if (placed > 0) setTool("select");
    } finally {
      if (imageRef.current) imageRef.current.value = "";
    }
  };

  const placeVideo = async (files: FileList | null) => {
    if (!files?.length || !manager) return;
    const file = files[0];
    if (!file || !file.type.startsWith("video/")) return;
    try {
      const objectUrl = URL.createObjectURL(file);
      const { left, top } = placePoint();
      try {
        await manager.addVideoFromUrl(objectUrl, left, top);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
      setTool("select");
    } catch (error) {
      toast.error(
        error instanceof Error && error.message === "video-too-long"
          ? t("videoTooLong")
          : t("videoUploadFailed"),
      );
    } finally {
      if (videoRef.current) videoRef.current.value = "";
    }
  };

  const placeAudio = async (files: FileList | null) => {
    if (!files?.length || !manager) return;
    const file = files[0];
    if (!file || !file.type.startsWith("audio/")) return;
    try {
      const dataUrl = await readDataUrl(file);
      const { left, top } = placePoint();
      await manager.addAudioFromUrl(dataUrl, left, top, file.name);
      setTool("select");
    } finally {
      if (audioRef.current) audioRef.current.value = "";
    }
  };

  const togglePin = () => {
    if (!manager) return;
    const next = manager.toggleActiveObjectLock();
    if (next == null) {
      toast.message(t("pinNeedSelection"));
      return;
    }
    setPinned(next);
  };
  const selectActive = tool === "select" || tool === "hand";
  const shapeActive = isShapeTool(tool);
  const SelectIcon = tool === "hand" ? Hand : MousePointer;
  const PinIcon = pinned ? Lock : Unlock;

  return (
    <TooltipProvider>
      <input
        ref={imageRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => void placeImage(e.target.files)}
      />
      <input
        ref={videoRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => void placeVideo(e.target.files)}
      />
      <input
        ref={audioRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => void placeAudio(e.target.files)}
      />
      <InfinityMobileTools
        open={toolsOpen}
        onOpenChange={setToolsOpen}
        tool={tool}
        pinned={pinned}
        onSelectTool={setTool}
        onTogglePin={togglePin}
        onUploadImage={() => imageRef.current?.click()}
        onUploadVideo={() => videoRef.current?.click()}
        onUploadAudio={() => audioRef.current?.click()}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-20 hidden justify-center px-3 md:flex">
        <div className={shell}>

          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={t("select")}
                    aria-pressed={selectActive}
                    className={cn(toolBtn, activeClass(selectActive))}
                  >
                    <SelectIcon className={menuIconClass} />
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={8} className="gap-2">
                <span>{t("select")}</span>
                <Kbd>V</Kbd>
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent
              side="top"
              align="start"
              sideOffset={10}
              className="min-w-48 rounded-2xl p-1.5"
            >
              <MenuItem
                label={t("select")}
                shortcut="V"
                onSelect={() => setTool("select")}
              >
                <MousePointer className={menuIconClass} />
              </MenuItem>
              <MenuItem
                label={t("move")}
                shortcut="H"
                onSelect={() => setTool("hand")}
              >
                <Hand className={menuIconClass} />
              </MenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <ToolButton
            label={pinned ? t("unpin") : t("pin")}
            pressed={pinned}
            onClick={togglePin}
            className={cn(toolBtn, activeClass(pinned))}
          >
            <PinIcon className={menuIconClass} />
          </ToolButton>

          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={t("uploadImage")}
                    className={toolBtn}
                  >
                    <ImageUp className={menuIconClass} />
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={8}>
                {t("uploadImage")}
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent
              side="top"
              align="start"
              sideOffset={10}
              className="min-w-48 rounded-2xl p-1.5"
            >
              <MenuItem
                label={t("uploadImage")}
                onSelect={() => imageRef.current?.click()}
              >
                <ImageUp className={menuIconClass} />
              </MenuItem>
              <CanvasImagesMenuItems
                placePoint={placePoint}
                onPlaced={() => setTool("select")}
              />
              <DropdownMenuSeparator />
              <MenuItem
                label={t("uploadVideo")}
                onSelect={() => videoRef.current?.click()}
              >
                <FileVideo className={menuIconClass} />
              </MenuItem>
              <MenuItem
                label={t("uploadAudio")}
                onSelect={() => audioRef.current?.click()}
              >
                <AudioLines className={menuIconClass} />
              </MenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <span
            aria-hidden
            className="mx-0.5 h-5 w-px shrink-0 self-center bg-border/60"
          />

          <ToolButton
            label={t("aiImage")}
            onClick={() =>
              useInfinityStore.getState().requestChatWithSlash("image")
            }
            className={toolBtn}
          >
            <ImagePlus className={menuIconClass} />
          </ToolButton>

          <ToolButton
            label={t("aiVideo")}
            onClick={() =>
              useInfinityStore.getState().requestChatWithSlash("video")
            }
            className={toolBtn}
          >
            <ImagePlay className={menuIconClass} />
          </ToolButton>

          <ToolButton
            label={t("frame")}
            shortcut="F"
            pressed={tool === "frame"}
            onClick={() => setTool("frame")}
            className={cn(toolBtn, activeClass(tool === "frame"))}
          >
            <Hash className={menuIconClass} />
          </ToolButton>

          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={t("rect")}
                    aria-pressed={shapeActive}
                    className={cn(toolBtn, activeClass(shapeActive))}
                  >
                    <Square className={menuIconClass} />
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={8}>
                {t("rect")}
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent
              side="top"
              align="center"
              sideOffset={10}
              className="min-w-48 rounded-2xl p-1.5"
            >
              <MenuItem
                label={t("rectangle")}
                shortcut="R"
                onSelect={() => setTool("rect")}
              >
                <Square className={menuIconClass} />
              </MenuItem>
              <MenuItem
                label={t("line")}
                shortcut="L"
                onSelect={() => setTool("line")}
              >
                <Minus className={menuIconClass} />
              </MenuItem>
              <MenuItem
                label={t("arrow")}
                shortcut="⇧L"
                onSelect={() => setTool("arrow")}
              >
                <ArrowUpRight className={menuIconClass} />
              </MenuItem>
              <MenuItem
                label={t("ellipse")}
                shortcut="O"
                onSelect={() => setTool("ellipse")}
              >
                <Circle className={menuIconClass} />
              </MenuItem>
              <MenuItem
                label={t("polygon")}
                onSelect={() => setTool("polygon")}
              >
                <Triangle className={menuIconClass} />
              </MenuItem>
              <MenuItem label={t("star")} onSelect={() => setTool("star")}>
                <Star className={menuIconClass} />
              </MenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <ToolButton
            label={t("pen")}
            shortcut="P"
            pressed={tool === "pen"}
            onClick={() => setTool("pen")}
            className={cn(toolBtn, activeClass(tool === "pen"))}
          >
            <Pencil className={menuIconClass} />
          </ToolButton>

          <ToolButton
            label={t("text")}
            shortcut="T"
            pressed={tool === "text"}
            onClick={() => setTool("text")}
            className={cn(toolBtn, activeClass(tool === "text"))}
          >
            <Type className={menuIconClass} />
          </ToolButton>

          <InsertTools toolBtn={toolBtn} menuIconClass={menuIconClass} />
        </div>
      </div>
    </TooltipProvider>
  );
}

function ToolButton({
  label,
  shortcut,
  pressed,
  onClick,
  className,
  children,
}: {
  label: string;
  shortcut?: string;
  pressed?: boolean;
  onClick: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={label}
          aria-pressed={pressed}
          onClick={onClick}
          className={className}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={8} className="gap-2">
        <span>{label}</span>
        {shortcut ? <Kbd>{shortcut}</Kbd> : null}
      </TooltipContent>
    </Tooltip>
  );
}

function MenuItem({
  children,
  label,
  shortcut,
  onSelect,
}: {
  children: ReactNode;
  label: string;
  shortcut?: string;
  onSelect: () => void;
}) {
  return (
    <DropdownMenuItem
      className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal"
      onSelect={onSelect}
    >
      {children}
      <span className="flex-1">{label}</span>
      {shortcut ? (
        <span className="text-muted-foreground">{shortcut}</span>
      ) : null}
    </DropdownMenuItem>
  );
}
