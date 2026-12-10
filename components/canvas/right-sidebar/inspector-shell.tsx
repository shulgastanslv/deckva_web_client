"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { PanelRightCloseIcon as PanelRightClose } from "@/components/icons/panel-right-close";
import { PanelRightOpenIcon as PanelRightOpen } from "@/components/icons/panel-right-open";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TooltipProvider } from "@/components/ui/tooltip";
import { sidebarFloatShell } from "@/components/canvas/sidebar/sidebar-ui";
import { EditorPanelActions } from "@/components/canvas/editor-panel-actions";
import { ImageCropDialog } from "@/components/canvas/image-crop-dialog";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";
import { MultiPanel } from "@/components/canvas/right-sidebar/multi-panel";
import { SelectionHeader } from "@/components/canvas/right-sidebar/selection-header";
import { SinglePanel } from "@/components/canvas/right-sidebar/single-panel";
import { EditorAiPanel } from "@/components/canvas/right-sidebar/ai-panel";
import { btnRound, type RightSidebarProps } from "@/components/canvas/right-sidebar/types";
import { cn } from "@/lib/utils";

export function InspectorShell({
  isRightCollapsed,
  setIsRightCollapsed,
  onPreview,
  onPhonePreview,
  panelMode = null,
}: RightSidebarProps) {
  const t = useTranslations("editor.inspector");
  const tAi = useTranslations("editor.ai");
  const api = useInspector();
  const showPanel = !isRightCollapsed;
  const selected = api.selectedObject;
  const [override, setOverride] = useState<"ai" | "props" | null>(panelMode);
  const previous = useRef(selected);

  useEffect(() => {
    if (panelMode === "ai" || panelMode === "props") setOverride(panelMode);
  }, [panelMode]);

  useEffect(() => {
    if (previous.current === selected) return;
    previous.current = selected;
    // Fresh selection → object props unless the caller forced AI.
    // Keep props when the phone Style sheet asked for them (no auto-flip to AI).
    setOverride(
      panelMode === "ai"
        ? "ai"
        : panelMode === "props" || selected
          ? "props"
          : null,
    );
  }, [selected, panelMode]);

  const showAi = override === "ai" || (!selected && override !== "props");
  const openAi = () => {
    setOverride("ai");
    setIsRightCollapsed(false);
  };

  return (
    <TooltipProvider delayDuration={300}>
      <div
        data-tour="editorInspector"
        className={cn(
          "relative flex h-full overflow-hidden transition-[width,opacity] duration-300 ease-out max-md:w-full",
          sidebarFloatShell,
          showPanel ? "md:w-[330px] md:opacity-100" : "md:w-14 md:opacity-100",
        )}
      >
        {isRightCollapsed ? (
          <aside className="hidden h-full w-full shrink-0 flex-col items-center gap-1 bg-background py-2 md:flex">
            <SidebarTip label={tAi("button")} side="left">
              <Button
                variant="ghost"
                size="icon"
                className={`text-muted-foreground hover:text-foreground ${btnRound}`}
                onClick={openAi}
                aria-label={tAi("button")}
              >
                <Sparkles className="size-5 stroke-[1.5]" />
              </Button>
            </SidebarTip>
            <SidebarTip label={t("expandPanel")} side="left">
              <Button
                variant="ghost"
                size="icon"
                className={`text-muted-foreground hover:text-foreground ${btnRound}`}
                onClick={() => setIsRightCollapsed(false)}
                aria-label={t("expandPanel")}
              >
                <PanelRightOpen className="size-5" />
              </Button>
            </SidebarTip>
          </aside>
        ) : null}
        <div
          className={cn(
            "flex min-h-0 min-w-0 flex-col overflow-hidden transition-[width,opacity] duration-300 ease-out max-md:w-full max-md:flex-1",
            showPanel ? "md:w-full md:flex-1 md:opacity-100" : "pointer-events-none md:w-0 md:flex-none md:opacity-0",
          )}
        >
          <div className={cn("flex shrink-0 items-center gap-1 px-3 py-2.5", showAi && !selected && "max-md:hidden")}>
            <EditorPanelActions
              onPreview={onPreview}
              onPhonePreview={onPhonePreview}
              className={cn("min-w-0 shrink", showAi && "max-md:hidden")}
            />
            <div className="ml-auto flex shrink-0 items-center">
            <SidebarTip
              label={showAi && selected ? tAi("backToProperties") : tAi("button")}
              side="bottom"
              className="shrink-0"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-pressed={showAi}
                className={`hover:text-foreground ${btnRound} ${
                  showAi ? "bg-muted/60 text-foreground" : "text-muted-foreground"
                }`}
                onClick={() => {
                  if (!selected) return;
                  if (showAi) setOverride("props");
                  else openAi();
                }}
                aria-label={showAi && selected ? tAi("backToProperties") : tAi("button")}
              >
                <Sparkles className="size-5 stroke-[1.5]" />
              </Button>
            </SidebarTip>
            <SidebarTip label={t("collapsePanel")} side="bottom" className="hidden shrink-0 md:inline-flex">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={`text-muted-foreground hover:text-foreground ${btnRound}`}
                onClick={() => setIsRightCollapsed(true)}
                aria-label={t("collapsePanel")}
              >
                <PanelRightClose className="size-5" />
              </Button>
            </SidebarTip>
            </div>
          </div>
          <div data-tour="editorObjectProps" className="flex min-h-0 min-w-0 flex-1 flex-col">
            {showAi ? (
              <EditorAiPanel scope={selected ? "selection" : "deck"} />
            ) : (
              <>
                <SelectionHeader />
                <ScrollArea className="min-h-0 flex-1">
                  {api.isMulti ? <MultiPanel /> : <SinglePanel />}
                </ScrollArea>
              </>
            )}
          </div>
        </div>
        <ImageCropDialog
          open={api.cropSrc !== null}
          src={api.cropSrc}
          onOpenChange={(open) => {
            if (!open) api.setCropSrc(null);
          }}
          onApply={api.applyCrop}
          onReset={api.resetCrop}
        />
      </div>
    </TooltipProvider>
  );
}
