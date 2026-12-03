"use client";

import { useTranslations } from "next-intl";
import { PanelRightCloseIcon as PanelRightClose } from "@/components/icons/panel-right-close";
import { PanelRightOpenIcon as PanelRightOpen } from "@/components/icons/panel-right-open";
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
import { btnRound, type RightSidebarProps } from "@/components/canvas/right-sidebar/types";
import { cn } from "@/lib/utils";

export function InspectorShell({
  isRightCollapsed,
  setIsRightCollapsed,
  onPreview,
  onPhonePreview,
}: RightSidebarProps) {
  const t = useTranslations("editor.inspector");
  const api = useInspector();
  const showPanel = !isRightCollapsed;

  return (
    <TooltipProvider delayDuration={300}>
      <div
        data-tour="editorInspector"
        className={cn(
          "relative flex h-full overflow-hidden transition-[width,opacity] duration-300 ease-out max-md:w-full",
          sidebarFloatShell,
          showPanel ? "md:w-80 md:opacity-100" : "md:w-12 md:opacity-100",
        )}
      >
        {isRightCollapsed ? (
          <aside className="hidden h-full w-12 shrink-0 flex-col items-center gap-2 bg-background py-3 md:flex">
            <SidebarTip label={t("expandPanel")} side="left">
              <Button
                variant="ghost"
                size="icon"
                className={`size-9 text-muted-foreground hover:text-foreground ${btnRound}`}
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
          <div className="flex shrink-0 items-center justify-between gap-2 px-3 py-2.5">
            <EditorPanelActions onPreview={onPreview} onPhonePreview={onPhonePreview} />
            <SidebarTip label={t("collapsePanel")} side="bottom" className="hidden shrink-0 md:inline-flex">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={`size-9 text-muted-foreground hover:text-foreground ${btnRound}`}
                onClick={() => setIsRightCollapsed(true)}
                aria-label={t("collapsePanel")}
              >
                <PanelRightClose className="size-5" />
              </Button>
            </SidebarTip>
          </div>
          <div data-tour="editorObjectProps" className="flex min-h-0 min-w-0 flex-1 flex-col">
            {!api.selectedObject ? (
              <ScrollArea className="min-h-0 flex-1">
                <div className="space-y-2 px-3.5 py-6">
                  <p className="text-[13px] font-medium text-foreground">{t("page")}</p>
                  <p className="text-[13px] leading-snug text-muted-foreground">{t("emptyHint")}</p>
                </div>
              </ScrollArea>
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
