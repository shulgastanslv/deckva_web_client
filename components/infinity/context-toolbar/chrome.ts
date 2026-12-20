import {
  infinityChromeGap,
  infinityChromeH,
  infinityChromeIcon,
  infinityChromeShellPad,
  infinityChromeSize,
  infinityChromeText,
} from "@/components/infinity/chrome-ui";
import type { ImageFxPreset } from "@/lib/infinity/image-fx";
import { LocalStorageKey } from "@/lib/keys";
import { cn } from "@/lib/utils";

/** Floating object chrome — compact Lovart-like density. */
export const shell = cn(
  "pointer-events-auto flex max-w-[calc(100vw-1.5rem)] items-center overflow-x-auto overscroll-x-contain rounded-md border-0 bg-background text-foreground shadow-sm dark:shadow-none",
  infinityChromeGap,
  infinityChromeShellPad,
);

export const divider = "mx-0.5 h-5 w-px shrink-0 self-center bg-border";

export const chip = cn(
  "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md bg-muted/40 px-2 font-normal text-foreground transition-colors hover:bg-muted/60 data-[state=open]:bg-muted/60",
  infinityChromeH,
  infinityChromeText,
);

export const chipIcon = cn(
  "inline-flex shrink-0 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted/40 data-[state=open]:bg-muted/40",
  infinityChromeSize,
);

export const chipIconActive = "bg-muted/40";

export const menuIconClass = infinityChromeIcon;

export const segmentTrack = "flex items-center gap-0.5 rounded-md bg-muted/40 p-0.5";

export const segmentBtn = cn(
  "rounded-md px-2 py-1 font-normal text-muted-foreground transition-colors",
  infinityChromeText,
);

export const segmentBtnActive = "bg-background text-foreground shadow-sm";

export const menuPanel =
  "min-w-36 rounded-md border-0 bg-popover p-1.5 text-popover-foreground shadow-sm dark:border-0 dark:shadow-none";

export const colorSwatch =
  "inline-flex size-9 shrink-0 items-center justify-center [&_button]:!size-[1.125rem] [&_button]:rounded-full [&_button]:ring-1 [&_button]:ring-border";

export const colorSwatchStroke =
  "inline-flex size-9 shrink-0 items-center justify-center [&_button]:!size-[1.125rem] [&_button]:rounded-full [&_button]:ring-2 [&_button]:ring-foreground [&_button]:ring-offset-0";

export const fontSelectChip =
  "[&_button]:h-9 [&_button]:w-auto [&_button]:min-w-[5.5rem] [&_button]:max-w-[8rem] [&_button]:rounded-md [&_button]:border-none [&_button]:bg-muted/40 [&_button]:px-2 [&_button]:text-[12px] [&_button]:shadow-none hover:[&_button]:bg-muted/60";

export const FRAME_PRESETS = [
  { id: "square", w: 1024, h: 1024, label: "1024 × 1024" },
  { id: "portrait", w: 1080, h: 1350, label: "1080 × 1350" },
  { id: "story", w: 1080, h: 1920, label: "1080 × 1920" },
  { id: "landscape", w: 1920, h: 1080, label: "1920 × 1080" },
] as const;

export const TEXT_SIZES = [12, 14, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120] as const;

export const TEXT_WEIGHTS = [
  { value: "400", labelKey: "weightRegular" as const },
  { value: "500", labelKey: "weightMedium" as const },
  { value: "600", labelKey: "weightSemibold" as const },
  { value: "700", labelKey: "weightBold" as const },
] as const;

export type TextAlign = "left" | "center" | "right" | "justify";

export const HEADER_SAFE = 48;
export const TOOLBAR_GAP = 10;
export const TOOLBAR_H = 44;

export const IMAGE_FX_PRESETS: ImageFxPreset[] = [
  "none",
  "grayscale",
  "sepia",
  "vintage",
  "polaroid",
];

export const MORE_CROP_BADGE_KEY = LocalStorageKey.imageMoreCropSeen;
