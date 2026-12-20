"use client";

import { useState, type ReactNode } from "react";

import { ExportModal } from "@/components/export/export-modal";
import { useInfinityStore } from "@/store/useInfinityStore";

import { FrameBar } from "./context-toolbar/frame-bar";
import { ImageBar } from "./context-toolbar/image-bar";
import { MediaBar } from "./context-toolbar/media-bar";
import { MultiBar } from "./context-toolbar/multi-bar";
import { PenBar } from "./context-toolbar/pen-bar";
import { ShapeBar } from "./context-toolbar/shape-bar";
import { TextBar } from "./context-toolbar/text-bar";
import { FrameBackgroundOffer } from "./frame-bg-offer";

export function InfinityContextToolbar() {
  const tool = useInfinityStore((s) => s.tool);
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [exportOpen, setExportOpen] = useState(false);

  let bar: ReactNode = null;
  if (tool === "pen") bar = <PenBar />;
  else if (selectionKind === "frame") {
    bar = <FrameBar onExport={() => setExportOpen(true)} />;
  } else if (selectionKind === "text") bar = <TextBar />;
  else if (selectionKind === "shape" || selectionKind === "path") {
    bar = <ShapeBar />;
  } else if (selectionKind === "image") bar = <ImageBar />;
  else if (selectionKind === "video" || selectionKind === "audio") {
    bar = <MediaBar />;
  } else if (selectionKind === "multi") {
    bar = <MultiBar onExport={() => setExportOpen(true)} />;
  }

  return (
    <>
      {bar}
      <FrameBackgroundOffer />
      <ExportModal open={exportOpen} onOpenChange={setExportOpen} />
    </>
  );
}
