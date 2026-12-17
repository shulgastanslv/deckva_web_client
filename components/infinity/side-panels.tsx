"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { ImageGalleryPreview } from "@/components/export/image-gallery-preview";
import { Button } from "@/components/ui/button";
import { ArrowUpRightIcon as ArrowUpRight } from "@/components/icons/arrow-up-right";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { DownloadIcon as Download } from "@/components/icons/download";
import { HashIcon as Hash } from "@/components/icons/hash";
import { ImageIcon as Image } from "@/components/icons/image";
import { SquareIcon as Square } from "@/components/icons/square";
import { TypeIcon as Type } from "@/components/icons/type";
import { XIcon as X } from "@/components/icons/x";
import { menuIconClass } from "@/components/studio/ui/sidebar-ui";
import { useInfinityManager } from "@/context/infinity-canvas";
import {
  buildLayerTree,
  type LayerKind,
  type LayerNode,
} from "@/lib/infinity/layer-tree";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

type GeneratedFileRow = {
  id: string;
  historyId: string;
  title: string;
  topic: string;
  previewUrl: string;
  indexInHistory: number;
};

const panelShell =
  "flex h-full w-[min(100%,20rem)] shrink-0 flex-col border-r border-border/40 bg-background";

export function InfinitySidePanels() {
  const sidePanel = useInfinityStore((s) => s.sidePanel);
  const open = sidePanel !== "none";
  const close = () => useInfinityStore.getState().setSidePanel("none");

  const body =
    sidePanel === "layers" ? (
      <LayersPanel />
    ) : sidePanel === "files" ? (
      <GeneratedFilesPanel />
    ) : null;

  return (
    <>
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 z-50 hidden w-[min(100%,20rem)] md:block",
          "transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        aria-hidden={!open}
      >
        <div
          className={cn(
            "pointer-events-auto h-full shadow-sm transition-opacity duration-300 ease-out",
            open ? "opacity-100 delay-0" : "opacity-0 delay-75",
          )}
        >
          {body}
        </div>
      </div>

      {open ? (
        <div className="absolute inset-0 z-50 flex animate-in fade-in duration-200 md:hidden">
          <div className="pointer-events-auto flex h-full w-[min(100%,20rem)] shadow-sm">
            {body}
          </div>
          <button
            type="button"
            className="min-w-0 flex-1 bg-foreground/20"
            aria-label="Close"
            onClick={close}
          />
        </div>
      ) : null}
    </>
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
  const [rows, setRows] = useState<LayerNode[]>([]);
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({});

  useEffect(() => {
    void documentEpoch;
    void selectionKind;
    const canvas = manager?.canvas;
    if (!canvas) {
      setRows([]);
      return;
    }
    const active = canvas.getActiveObject();
    setRows(buildLayerTree(canvas.getObjects(), active, t));
  }, [documentEpoch, manager, selectionKind, t]);

  const toggleCollapsed = (index: number) => {
    setCollapsed((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <aside className={panelShell}>
      <PanelHeader
        title={t("layers")}
        onClose={() => useInfinityStore.getState().setSidePanel("none")}
      />

      <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto px-3.5 pb-3">
        {rows.length === 0 ? (
          <p className="px-1 py-6 text-center text-[13px] text-muted-foreground">
            {t("layersEmpty")}
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {rows.map((row) => (
              <LayerTreeItem
                key={row.index}
                node={row}
                depth={0}
                collapsed={Boolean(collapsed[row.index])}
                onToggle={() => toggleCollapsed(row.index)}
                onSelect={(index) => manager?.selectObjectAt(index)}
              />
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}

function LayerTreeItem({
  node,
  depth,
  collapsed,
  onToggle,
  onSelect,
}: {
  node: LayerNode;
  depth: number;
  collapsed: boolean;
  onToggle: () => void;
  onSelect: (index: number) => void;
}) {
  const hasChildren = Boolean(node.children && node.children.length > 0);

  return (
    <li>
      <div
        className={cn(
          "flex w-full items-center gap-1 rounded-md py-1.5 pr-2 text-[13px] font-normal transition-colors",
          node.selected
            ? "bg-muted/60 text-foreground"
            : "text-foreground hover:bg-muted/40",
        )}
        style={{ paddingLeft: 6 + depth * 12 }}
      >
        {hasChildren ? (
          <button
            type="button"
            aria-expanded={!collapsed}
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            onClick={onToggle}
          >
            {collapsed ? (
              <ChevronRight className="size-3.5 stroke-[1.5]" />
            ) : (
              <ChevronDown className="size-3.5 stroke-[1.5]" />
            )}
          </button>
        ) : (
          <span className="size-6 shrink-0" aria-hidden />
        )}
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
          onClick={() => onSelect(node.index)}
        >
          <LayerIcon kind={node.kind} previewUrl={node.previewUrl} />
          <span className="min-w-0 flex-1 truncate">{node.label}</span>
        </button>
      </div>
      {hasChildren && !collapsed ? (
        <ul className="flex flex-col gap-0.5">
          {node.children!.map((child) => (
            <LayerTreeItem
              key={child.index}
              node={child}
              depth={depth + 1}
              collapsed={false}
              onToggle={() => undefined}
              onSelect={onSelect}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
function GeneratedFilesPanel() {
  const t = useTranslations("infinity.zoom");
  const history = useInfinityStore((s) => s.generationHistory);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryTitle, setGalleryTitle] = useState("");

  const files = useMemo<GeneratedFileRow[]>(() => {
    const rows: GeneratedFileRow[] = [];
    for (const item of history) {
      item.previewUrls.forEach((url, i) => {
        rows.push({
          id: `${item.id}-${i}`,
          historyId: item.id,
          title:
            item.previewUrls.length > 1
              ? `${item.topic || item.style} ${i + 1}`
              : item.topic || item.style || t("generatedFile"),
          topic: item.topic || item.style || t("generatedFile"),
          previewUrl: url,
          indexInHistory: i,
        });
      });
    }
    return rows;
  }, [history, t]);

  const openGallery = (file: GeneratedFileRow) => {
    const item = history.find((row) => row.id === file.historyId);
    const urls = item?.previewUrls?.length
      ? item.previewUrls
      : [file.previewUrl];
    setGalleryUrls(urls);
    setGalleryIndex(file.indexInHistory);
    setGalleryTitle(file.topic);
    setGalleryOpen(true);
  };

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

      <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto px-3.5 pb-3">
        {files.length === 0 ? (
          <p className="px-1 py-8 text-center text-[13px] text-muted-foreground">
            {t("generatedFilesEmpty")}
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {files.map((file) => (
              <li key={file.id}>
                <div className="flex items-center gap-2.5 rounded-md px-1 py-2 hover:bg-muted/40">
                  <button
                    type="button"
                    className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring/20"
                    onClick={() => openGallery(file)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={file.previewUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    className="min-w-0 flex-1 truncate text-left text-[13px] font-normal text-foreground outline-none"
                    onClick={() => openGallery(file)}
                  >
                    {file.title}
                  </button>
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

      <ImageGalleryPreview
        open={galleryOpen}
        onOpenChange={setGalleryOpen}
        urls={galleryUrls}
        initialIndex={galleryIndex}
        title={galleryTitle}
      />
    </aside>
  );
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

  const className = "size-5 shrink-0 stroke-[1.5] text-muted-foreground";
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
