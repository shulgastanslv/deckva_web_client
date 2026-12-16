"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { FabricObject } from "fabric";

import { Button } from "@/components/ui/button";
import { ArrowUpRightIcon as ArrowUpRight } from "@/components/icons/arrow-up-right";
import { DownloadIcon as Download } from "@/components/icons/download";
import { HashIcon as Hash } from "@/components/icons/hash";
import { ImageIcon as Image } from "@/components/icons/image";
import { SquareIcon as Square } from "@/components/icons/square";
import { TypeIcon as Type } from "@/components/icons/type";
import { XIcon as X } from "@/components/icons/x";
import { menuIconClass } from "@/components/studio/ui/sidebar-ui";
import { useInfinityManager } from "@/context/infinity-canvas";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

type LayerKind = "frame" | "text" | "image" | "arrow" | "path" | "shape";

type LayerRow = {
  index: number;
  label: string;
  kind: LayerKind;
  selected: boolean;
  previewUrl?: string;
};

type GeneratedFileRow = {
  id: string;
  title: string;
  previewUrl: string;
};

const panelShell =
  "flex h-full w-[min(100%,20rem)] shrink-0 flex-col border-r border-border/40 bg-background";

export function InfinitySidePanels() {
  const sidePanel = useInfinityStore((s) => s.sidePanel);
  const open = sidePanel !== "none";

  return (
    <div
      className={cn(
        "hidden h-full shrink-0 overflow-hidden transition-[width,opacity] duration-300 ease-out md:block",
        open
          ? "w-[min(100%,20rem)] opacity-100 delay-0"
          : "w-0 opacity-0 delay-75",
      )}
      aria-hidden={!open}
    >
      {sidePanel === "layers" ? <LayersPanel /> : null}
      {sidePanel === "files" ? <GeneratedFilesPanel /> : null}
    </div>
  );
}

function PanelHeader({
  title,
  onClose,
}: {
  title: string;
  onClose: () => void;
}) {
  const t = useTranslations("infinity.zoom");
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 px-3.5">
      <h2 className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="rounded-md"
        aria-label={t("close")}
        onClick={onClose}
      >
        <X className={menuIconClass} />
      </Button>
    </header>
  );
}

function LayersPanel() {
  const t = useTranslations("infinity.zoom");
  const manager = useInfinityManager();
  const documentEpoch = useInfinityStore((s) => s.documentEpoch);
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [rows, setRows] = useState<LayerRow[]>([]);

  useEffect(() => {
    void documentEpoch;
    void selectionKind;
    const canvas = manager?.canvas;
    if (!canvas) {
      setRows([]);
      return;
    }
    const active = canvas.getActiveObject();
    const next = canvas.getObjects().map((obj, index) => {
      const meta = obj as FabricObject & {
        infinityKind?: string;
        name?: string;
        text?: string;
        type?: string;
      };
      const kind = resolveLayerKind(obj);
      const label = layerLabel(meta, kind, index, t);
      const imageLike = obj as FabricObject & { getSrc?: () => string };
      const previewUrl =
        obj.type === "image" && typeof imageLike.getSrc === "function"
          ? imageLike.getSrc()
          : undefined;
      return {
        index,
        label,
        kind,
        selected: obj === active,
        previewUrl,
      };
    });
    setRows([...next].reverse());
  }, [documentEpoch, manager, selectionKind, t]);

  return (
    <aside className={panelShell}>
      <PanelHeader
        title={t("layers")}
        onClose={() => useInfinityStore.getState().setSidePanel("none")}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {rows.length === 0 ? (
          <p className="px-3 py-6 text-center text-[13px] text-muted-foreground">
            {t("layersEmpty")}
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {rows.map((row) => (
              <li key={row.index}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-[13px] font-normal transition-colors",
                    row.selected
                      ? "bg-muted/60 text-foreground"
                      : "text-foreground hover:bg-muted/40",
                  )}
                  onClick={() => manager?.selectObjectAt(row.index)}
                >
                  <LayerIcon kind={row.kind} previewUrl={row.previewUrl} />
                  <span className="min-w-0 flex-1 truncate">{row.label}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}

function GeneratedFilesPanel() {
  const t = useTranslations("infinity.zoom");
  const history = useInfinityStore((s) => s.generationHistory);

  const files = useMemo<GeneratedFileRow[]>(() => {
    const rows: GeneratedFileRow[] = [];
    for (const item of history) {
      item.previewUrls.forEach((url, i) => {
        rows.push({
          id: `${item.id}-${i}`,
          title:
            item.previewUrls.length > 1
              ? `${item.topic || item.style} ${i + 1}`
              : item.topic || item.style || t("generatedFile"),
          previewUrl: url,
        });
      });
    }
    return rows;
  }, [history, t]);

  const download = async (file: GeneratedFileRow) => {
    try {
      const res = await fetch(file.previewUrl);
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = `${file.title.replace(/[^\w\-]+/g, "-").slice(0, 48) || "file"}.png`;
      a.click();
      URL.revokeObjectURL(href);
    } catch {
      window.open(file.previewUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <aside className={panelShell}>
      <PanelHeader
        title={t("generatedFiles")}
        onClose={() => useInfinityStore.getState().setSidePanel("none")}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {files.length === 0 ? (
          <p className="px-3 py-8 text-center text-[13px] text-muted-foreground">
            {t("generatedFilesEmpty")}
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {files.map((file) => (
              <li key={file.id}>
                <div className="flex items-center gap-2.5 rounded-md px-2 py-2 hover:bg-muted/40">
                  <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted/50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={file.previewUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                  </div>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-normal text-foreground">
                    {file.title}
                  </span>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="rounded-md"
                    aria-label={t("downloadFile")}
                    onClick={() => void download(file)}
                  >
                    <Download className={menuIconClass} />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}

function resolveLayerKind(obj: FabricObject): LayerKind {
  const meta = obj as FabricObject & { infinityKind?: string };
  if (isInfinityFrame(obj)) return "frame";
  if (meta.infinityKind === "arrow") return "arrow";
  if (obj.type === "textbox" || obj.type === "i-text" || obj.type === "text") {
    return "text";
  }
  if (obj.type === "image") return "image";
  if (obj.type === "path") return "path";
  return "shape";
}

function layerLabel(
  meta: {
    name?: string;
    text?: string;
    type?: string;
    infinityKind?: string;
  },
  kind: LayerKind,
  index: number,
  t: (key: string) => string,
) {
  if (kind === "frame") return t("layerFrame");
  if (kind === "text") {
    const text = String(meta.text ?? "").trim();
    return text ? text.slice(0, 28) : t("layerText");
  }
  if (kind === "arrow") return t("layerArrow");
  if (kind === "image") {
    if (typeof meta.name === "string" && meta.name && meta.name !== "frame") {
      return meta.name;
    }
    return t("layerImage");
  }
  if (kind === "path") return t("layerPath");
  if (typeof meta.name === "string" && meta.name) return meta.name;
  if (meta.type === "rect") return t("layerRectangle");
  if (meta.type === "ellipse") return t("layerEllipse");
  return `${t("layerShape")} ${index + 1}`;
}

function LayerIcon({
  kind,
  previewUrl,
}: {
  kind: LayerKind;
  previewUrl?: string;
}) {
  if (previewUrl) {
    return (
      <span className="relative size-5 shrink-0 overflow-hidden rounded-[3px] bg-muted/50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={previewUrl} alt="" className="size-full object-cover" />
      </span>
    );
  }

  const className = "size-4 shrink-0 stroke-[1.5] text-muted-foreground";
  switch (kind) {
    case "frame":
      return <Hash className={className} />;
    case "text":
      return <Type className={className} />;
    case "arrow":
      return <ArrowUpRight className={className} />;
    case "image":
    case "path":
      return <Image className={className} />;
    default:
      return <Square className={className} />;
  }
}
