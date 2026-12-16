"use client";

import { useRef, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInfinityManager } from "@/context/infinity-canvas";
import { ArrowUpRightIcon as ArrowUpRight } from "@/components/icons/arrow-up-right";
import { CircleIcon as Circle } from "@/components/icons/circle";
import { HashIcon as Hash } from "@/components/icons/hash";
import { ImageIcon as Image } from "@/components/icons/image";
import { MapPinIcon as MapPin } from "@/components/icons/map-pin";
import { MinusIcon as Minus } from "@/components/icons/minus";
import { MousePointerIcon as MousePointer } from "@/components/icons/mouse-pointer";
import { HandIcon as Hand } from "@/components/icons/hand";
import { PencilIcon as Pencil } from "@/components/icons/pencil";
import { SquareIcon as Square } from "@/components/icons/square";
import { StarIcon as Star } from "@/components/icons/star";
import { TriangleIcon as Triangle } from "@/components/icons/triangle";
import { TypeIcon as Type } from "@/components/icons/type";
import { menuIconClass } from "@/components/studio/ui/sidebar-ui";
import { isShapeTool, type InfinityTool } from "@/lib/infinity/types";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

const shell =
  "pointer-events-auto flex items-center gap-0.5 rounded-md bg-background px-1.5 py-1.5 text-foreground shadow-sm dark:bg-muted/80";

const toolBtn =
  "rounded-md text-foreground hover:bg-muted/50 data-[state=open]:bg-muted/50";

const divider = "mx-0.5 h-6 w-px shrink-0 bg-border/60";

function activeClass(active: boolean) {
  return active
    ? "bg-muted text-muted-foreground hover:bg-muted hover:text-muted-foreground"
    : undefined;
}

export function InfinityBottomToolbar() {
  const t = useTranslations("infinity.toolbar");
  const tool = useInfinityStore((s) => s.tool);
  const manager = useInfinityManager();
  const fileRef = useRef<HTMLInputElement>(null);

  const setTool = (next: InfinityTool) => {
    if (next === "pen") {
      manager?.setBrush(useInfinityStore.getState().brush);
    }
    manager?.setTool(next);
    useInfinityStore.getState().setTool(next);
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length || !manager) return;
    const file = files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    try {
      const vp = manager.getViewport();
      const left = (-vp.panX + 160) / vp.zoom;
      const top = (-vp.panY + 160) / vp.zoom;
      await manager.addImageFromUrl(url, left, top);
      setTool("select");
    } finally {
      URL.revokeObjectURL(url);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const shapeActive = isShapeTool(tool);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex justify-center px-4">
      <div className={shell}>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void onFiles(e.target.files)}
        />

        <Button
          type="button"
          size="icon"
          variant="ghost"
          title={`${t("select")} V`}
          aria-label={t("select")}
          aria-pressed={tool === "select"}
          onClick={() => setTool("select")}
          className={cn(toolBtn, activeClass(tool === "select"))}
        >
          <MousePointer className={menuIconClass} />
        </Button>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          title={`${t("hand")} H`}
          aria-label={t("hand")}
          aria-pressed={tool === "hand"}
          onClick={() => setTool("hand")}
          className={cn(toolBtn, activeClass(tool === "hand"))}
        >
          <Hand className={menuIconClass} />
        </Button>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          title={`${t("frame")} F`}
          aria-label={t("frame")}
          aria-pressed={tool === "frame"}
          onClick={() => setTool("frame")}
          className={cn(toolBtn, activeClass(tool === "frame"))}
        >
          <MapPin className={menuIconClass} />
        </Button>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          title={t("uploadImage")}
          aria-label={t("uploadImage")}
          onClick={() => fileRef.current?.click()}
          className={toolBtn}
        >
          <Image className={menuIconClass} />
        </Button>

        <span className={divider} aria-hidden />

        <Button
          type="button"
          size="icon"
          variant="ghost"
          title={t("section")}
          aria-label={t("section")}
          aria-pressed={tool === "section"}
          onClick={() => setTool("section")}
          className={cn(toolBtn, activeClass(tool === "section"))}
        >
          <Hash className={menuIconClass} />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              title={t("rect")}
              aria-label={t("rect")}
              aria-pressed={shapeActive}
              className={cn(toolBtn, activeClass(shapeActive))}
            >
              <Square className={menuIconClass} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="center"
            sideOffset={10}
            className="min-w-48 rounded-2xl p-1.5"
          >
            <ShapeItem
              label={t("rectangle")}
              shortcut="R"
              onSelect={() => setTool("rect")}
            >
              <Square className={menuIconClass} />
            </ShapeItem>
            <ShapeItem
              label={t("line")}
              shortcut="L"
              onSelect={() => setTool("line")}
            >
              <Minus className={menuIconClass} />
            </ShapeItem>
            <ShapeItem
              label={t("arrow")}
              shortcut="⇧L"
              onSelect={() => setTool("arrow")}
            >
              <ArrowUpRight className={menuIconClass} />
            </ShapeItem>
            <ShapeItem
              label={t("ellipse")}
              shortcut="O"
              onSelect={() => setTool("ellipse")}
            >
              <Circle className={menuIconClass} />
            </ShapeItem>
            <ShapeItem label={t("polygon")} onSelect={() => setTool("polygon")}>
              <Triangle className={menuIconClass} />
            </ShapeItem>
            <ShapeItem label={t("star")} onSelect={() => setTool("star")}>
              <Star className={menuIconClass} />
            </ShapeItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          title={`${t("pen")} P`}
          aria-label={t("pen")}
          aria-pressed={tool === "pen"}
          onClick={() => setTool("pen")}
          className={cn(toolBtn, activeClass(tool === "pen"))}
        >
          <Pencil className={menuIconClass} />
        </Button>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          title={`${t("text")} T`}
          aria-label={t("text")}
          aria-pressed={tool === "text"}
          onClick={() => setTool("text")}
          className={cn(toolBtn, activeClass(tool === "text"))}
        >
          <Type className={menuIconClass} />
        </Button>
      </div>
    </div>
  );
}

function ShapeItem({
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
