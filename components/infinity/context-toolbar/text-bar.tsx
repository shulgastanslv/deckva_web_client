"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { FabricObject } from "fabric";

import { ApplyAcrossSlidesButton } from "@/components/infinity/apply-across-slides-offer";
import { AlignCenterIcon as AlignCenter } from "@/components/icons/align-center";
import { AlignJustifyIcon as AlignJustify } from "@/components/icons/align-justify";
import { AlignLeftIcon as AlignLeft } from "@/components/icons/align-left";
import { AlignRightIcon as AlignRight } from "@/components/icons/align-right";
import { BoldIcon as Bold } from "@/components/icons/bold";
import { CaseLowerIcon as CaseLower } from "@/components/icons/case-lower";
import { CaseSensitiveIcon as CaseSensitive } from "@/components/icons/case-sensitive";
import { CaseUpperIcon as CaseUpper } from "@/components/icons/case-upper";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { DownloadIcon as Download } from "@/components/icons/download";
import { EqualIcon as Equal } from "@/components/icons/equal";
import { ListIcon as List } from "@/components/icons/list";
import { ListOrderedIcon as ListOrdered } from "@/components/icons/list-ordered";
import { SlidersIcon as Sliders } from "@/components/icons/sliders";
import { StrikethroughIcon as Strikethrough } from "@/components/icons/strikethrough";
import { UnderlineIcon as Underline } from "@/components/icons/underline";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { FontSelect } from "@/components/studio/ui/font-select";
import { useInfinityManager } from "@/context/infinity-canvas";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

import { asCssColor } from "./as-css-color";
import { ChipSelect } from "./chip-select";
import {
  chip,
  chipIcon,
  chipIconActive,
  colorSwatch,
  divider,
  fontSelectChip,
  menuIconClass,
  menuPanel,
  shell,
  TEXT_SIZES,
  TEXT_WEIGHTS,
  type TextAlign,
} from "./chrome";
import { FloatingAboveSelection } from "./floating-above-selection";
import { OpacityControl } from "./opacity-control";
import { applyTextList, transformTextCase } from "./text-bar-helpers";

export function TextBar() {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [fill, setFill] = useState("#171717");
  const [stroke, setStroke] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(0);
  const [fontFamily, setFontFamily] = useState("Inter");
  const [fontWeight, setFontWeight] = useState("400");
  const [fontSize, setFontSize] = useState(48);
  const [align, setAlign] = useState<TextAlign>("left");
  const [lineHeight, setLineHeight] = useState(1.16);
  const [charSpacing, setCharSpacing] = useState(0);
  const [underline, setUnderline] = useState(false);
  const [linethrough, setLinethrough] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [strokeOpen, setStrokeOpen] = useState(false);

  useEffect(() => {
    if (selectionKind !== "text") return;
    const obj = manager?.getActiveObjects()[0] as
      | (FabricObject & {
          fontFamily?: string;
          fontWeight?: string | number;
          fontSize?: number;
          textAlign?: string;
          stroke?: string;
          strokeWidth?: number;
          lineHeight?: number;
          charSpacing?: number;
          underline?: boolean;
          linethrough?: boolean;
        })
      | undefined;
    if (!obj) return;
    setFill(asCssColor(obj.fill, "#171717"));
    setStroke(asCssColor(obj.stroke, "#000000"));
    setStrokeWidth(Math.round(obj.strokeWidth ?? 0));
    setFontFamily(String(obj.fontFamily ?? "Inter").replace(/["']/g, ""));
    setFontWeight(String(obj.fontWeight ?? "400"));
    setFontSize(Math.round(obj.fontSize ?? 48));
    setLineHeight(Number(obj.lineHeight ?? 1.16));
    setCharSpacing(Math.round(obj.charSpacing ?? 0));
    setUnderline(Boolean(obj.underline));
    setLinethrough(Boolean(obj.linethrough));
    const nextAlign = (obj.textAlign ?? "left") as TextAlign;
    setAlign(
      nextAlign === "center" ||
        nextAlign === "right" ||
        nextAlign === "justify"
        ? nextAlign
        : "left",
    );
  }, [manager, selectionKind]);

  const applyText = (partial: Parameters<
    NonNullable<ReturnType<typeof useInfinityManager>>["updateActiveText"]
  >[0]) => {
    manager?.updateActiveText(partial);
  };

  const AlignIcon =
    align === "center"
      ? AlignCenter
      : align === "right"
        ? AlignRight
        : align === "justify"
          ? AlignJustify
          : AlignLeft;

  const weightLabel =
    TEXT_WEIGHTS.find((w) => w.value === fontWeight)?.labelKey ??
    "weightRegular";

  const isBold = Number(fontWeight) >= 600;

  const toggleBold = () => {
    const next = isBold ? "400" : "700";
    setFontWeight(next);
    applyText({ fontWeight: next });
  };

  const transformCase = (mode: "upper" | "lower" | "title") => {
    transformTextCase(manager, mode);
  };

  const applyList = (mode: "bullet" | "ordered") => {
    applyTextList(manager, mode);
  };

  return (
    <FloatingAboveSelection>
      <div className={shell}>
        <ColorPicker
          compact
          value={fill}
          onChange={(color) => {
            setFill(color);
            applyText({ fill: color });
          }}
          title={t("fill")}
          className={colorSwatch}
        />

        <Popover open={strokeOpen} onOpenChange={setStrokeOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className={cn(chipIcon, strokeOpen && chipIconActive)}
              aria-label={t("stroke")}
            >
              <span
                className="size-4 rounded-full border-2 border-foreground"
                style={{ borderColor: strokeWidth > 0 ? stroke : undefined }}
              />
            </button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="center"
            sideOffset={10}
            className="w-[260px] rounded-2xl border-0 p-0 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-border/40 px-3.5 py-3">
              <p className="text-[14px] font-normal text-foreground">
                {t("stroke")}
              </p>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="rounded-md"
                aria-label="Close"
                onClick={() => setStrokeOpen(false)}
              >
                <X className="size-4 stroke-[1.5]" />
              </Button>
            </div>
            <div className="space-y-3 p-3.5">
              <div className="flex items-center gap-2">
                <label className={cn(chip, "flex-1 gap-2")}>
                  <Equal className="size-4 stroke-[1.5] text-muted-foreground" />
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={strokeWidth}
                    aria-label={t("stroke")}
                    onChange={(e) => {
                      const next = Math.max(0, Number(e.target.value) || 0);
                      setStrokeWidth(next);
                      applyText({
                        strokeWidth: next,
                        stroke: next > 0 ? stroke : "",
                      });
                    }}
                    className="w-10 bg-transparent tabular-nums outline-none"
                  />
                  <span className="text-muted-foreground">px</span>
                </label>
              </div>
              <ColorPicker
                value={stroke}
                onChange={(color) => {
                  setStroke(color);
                  const width = strokeWidth > 0 ? strokeWidth : 1;
                  setStrokeWidth(width);
                  applyText({ stroke: color, strokeWidth: width });
                }}
                title={t("stroke")}
              />
            </div>
          </PopoverContent>
        </Popover>

        <span className={divider} aria-hidden />

        <FontSelect
          compact
          value={fontFamily}
          onChange={(family) => {
            setFontFamily(family);
            applyText({ fontFamily: family });
          }}
          className={fontSelectChip}
        />

        <ChipSelect label={t(weightLabel)}>
          {TEXT_WEIGHTS.map((weight) => (
            <DropdownMenuItem
              key={weight.value}
              className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal"
              onSelect={() => {
                setFontWeight(weight.value);
                applyText({ fontWeight: weight.value });
              }}
            >
              {t(weight.labelKey)}
            </DropdownMenuItem>
          ))}
        </ChipSelect>

        <ChipSelect label={fontSize} className="min-w-[3.5rem] justify-center">
          {TEXT_SIZES.map((size) => (
            <DropdownMenuItem
              key={size}
              className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal tabular-nums"
              onSelect={() => {
                setFontSize(size);
                applyText({ fontSize: size });
              }}
            >
              {size}
            </DropdownMenuItem>
          ))}
        </ChipSelect>

        <span className={divider} aria-hidden />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={chip} aria-label={t("align")}>
              <AlignIcon className="size-4 stroke-[1.5]" />
              <ChevronDown className="size-3.5 stroke-[1.5] text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="center"
            sideOffset={8}
            className={menuPanel}
          >
            {(
              [
                ["left", AlignLeft, "alignLeft"],
                ["center", AlignCenter, "alignCenter"],
                ["right", AlignRight, "alignRight"],
                ["justify", AlignJustify, "alignJustify"],
              ] as const
            ).map(([value, Icon, labelKey]) => (
              <DropdownMenuItem
                key={value}
                className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal"
                onSelect={() => {
                  setAlign(value);
                  applyText({ textAlign: value });
                }}
              >
                <Icon className={menuIconClass} />
                {t(labelKey)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className={cn(chipIcon, settingsOpen && chipIconActive)}
              aria-label={t("textSettings")}
              aria-pressed={settingsOpen}
            >
              <Sliders className={menuIconClass} />
            </button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="center"
            sideOffset={10}
            className="w-[280px] rounded-2xl border-0 p-2.5 shadow-sm"
          >
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <label className={cn(chip, "min-w-0 flex-1 gap-2")}>
                  <span className="text-muted-foreground">↕</span>
                  <input
                    type="number"
                    step={0.05}
                    min={0.8}
                    max={3}
                    value={Number(lineHeight.toFixed(2))}
                    aria-label={t("lineHeight")}
                    onChange={(e) => {
                      const next = Math.min(
                        3,
                        Math.max(0.8, Number(e.target.value) || 1.16),
                      );
                      setLineHeight(next);
                      applyText({ lineHeight: next });
                    }}
                    className="min-w-0 flex-1 bg-transparent tabular-nums outline-none"
                  />
                </label>
                <label className={cn(chip, "min-w-0 flex-1 gap-2")}>
                  <span className="text-muted-foreground">↔</span>
                  <input
                    type="number"
                    value={charSpacing}
                    aria-label={t("letterSpacing")}
                    onChange={(e) => {
                      const next = Number(e.target.value) || 0;
                      setCharSpacing(next);
                      applyText({ charSpacing: next });
                    }}
                    className="min-w-0 flex-1 bg-transparent tabular-nums outline-none"
                  />
                </label>
              </div>

              <div className="flex gap-2">
                <div className={cn(chip, "flex-1 justify-center gap-0.5 px-1")}>
                  <button
                    type="button"
                    className={cn(chipIcon, "size-8", isBold && chipIconActive)}
                    aria-pressed={isBold}
                    aria-label={t("bold")}
                    onClick={toggleBold}
                  >
                    <Bold className="size-4 stroke-[1.5]" />
                  </button>
                  <button
                    type="button"
                    className={cn(
                      chipIcon,
                      "size-8",
                      underline && chipIconActive,
                    )}
                    aria-pressed={underline}
                    aria-label={t("underline")}
                    onClick={() => {
                      const next = !underline;
                      setUnderline(next);
                      applyText({ underline: next });
                    }}
                  >
                    <Underline className="size-4 stroke-[1.5]" />
                  </button>
                  <button
                    type="button"
                    className={cn(
                      chipIcon,
                      "size-8",
                      linethrough && chipIconActive,
                    )}
                    aria-pressed={linethrough}
                    aria-label={t("strikethrough")}
                    onClick={() => {
                      const next = !linethrough;
                      setLinethrough(next);
                      applyText({ linethrough: next });
                    }}
                  >
                    <Strikethrough className="size-4 stroke-[1.5]" />
                  </button>
                </div>
                <div className={cn(chip, "flex-1 justify-center gap-0.5 px-1")}>
                  <button
                    type="button"
                    className={cn(chipIcon, "size-8")}
                    aria-label={t("listOrdered")}
                    onClick={() => applyList("ordered")}
                  >
                    <ListOrdered className="size-4 stroke-[1.5]" />
                  </button>
                  <button
                    type="button"
                    className={cn(chipIcon, "size-8")}
                    aria-label={t("list")}
                    onClick={() => applyList("bullet")}
                  >
                    <List className="size-4 stroke-[1.5]" />
                  </button>
                </div>
              </div>

              <div className={cn(chip, "justify-center gap-0.5 px-1")}>
                <button
                  type="button"
                  className={cn(chipIcon, "size-8")}
                  aria-label={t("caseTitle")}
                  onClick={() => transformCase("title")}
                >
                  <CaseSensitive className="size-4 stroke-[1.5]" />
                </button>
                <button
                  type="button"
                  className={cn(chipIcon, "size-8")}
                  aria-label={t("caseUpper")}
                  onClick={() => transformCase("upper")}
                >
                  <CaseUpper className="size-4 stroke-[1.5]" />
                </button>
                <button
                  type="button"
                  className={cn(chipIcon, "size-8")}
                  aria-label={t("caseLower")}
                  onClick={() => transformCase("lower")}
                >
                  <CaseLower className="size-4 stroke-[1.5]" />
                </button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <span className={divider} aria-hidden />

        <OpacityControl />

        <span className={divider} aria-hidden />

        <ApplyAcrossSlidesButton
          className={chipIcon}
          iconClassName={menuIconClass}
        />

        <button
          type="button"
          className={chipIcon}
          aria-label={t("export")}
          onClick={() => manager?.exportActiveObject("text.png")}
        >
          <Download className={menuIconClass} />
        </button>
      </div>
    </FloatingAboveSelection>
  );
}
