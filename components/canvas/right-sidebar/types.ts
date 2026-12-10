import type { MaskKind } from "@/lib/canvas/object-appearance";

export type TextAlign = "left" | "center" | "right" | "justify";

export type RightSidebarProps = {
  isRightCollapsed: boolean;
  setIsRightCollapsed: (v: boolean) => void;
  onPreview?: () => void;
  onPhonePreview?: () => void;
  /** Exclusive right-rail mode: chat or object inspector. */
  panelMode?: "ai" | "props" | null;
  onPanelModeChange?: (mode: "ai" | "props") => void;
};

export type InspectedProperties = {
  type: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  padding: number;
  angle: number;
  width: number;
  height: number;
  rx?: number;
  src?: string;
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  lineHeight?: number;
  textAlign?: TextAlign;
  isBold?: boolean;
  isItalic?: boolean;
  isUnderline?: boolean;
  charSpacing?: number;
  backgroundColor?: string;
  isLocked?: boolean;
  blendMode?: string;
  mask?: MaskKind;
  gradientFrom?: string | null;
  gradientTo?: string | null;
  hasShadow: boolean;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
};

export const btnRound = "rounded-md";
