import { notify } from "@/lib/notify";
import type { FabricCanvasJSON } from "@/lib/types";

export type QuickExportFormat = "png" | "jpeg" | "pdf";

/** Infinity MVP stub — slide Fabric export removed with the old canvas. */
export async function quickExportSlides(_input: {
  slides: Array<{ id: number; canvasJSON: FabricCanvasJSON }>;
  size: { width: number; height: number };
  title: string;
  format: QuickExportFormat;
}): Promise<void> {
  notify.info("Export comes in a later update");
}
