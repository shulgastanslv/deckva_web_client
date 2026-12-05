"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { ArrowUpIcon as ArrowUp } from "@/components/icons/arrow-up";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { GlobeIcon as Globe } from "@/components/icons/globe";
import { PlayIcon as Play, PlayIcon } from "@/components/icons/play";
import { ExternalLinkIcon } from "@/components/icons/external-link";
import { SmartphoneIcon as Smartphone } from "@/components/icons/smartphone";
import { useTranslations } from "next-intl";

import { AuthModal } from "@/components/auth";
import { ExportModal } from "@/components/export-modal";
import { FigmaTransferModal } from "@/components/figma-transfer-modal";
import { PublishCommunityDialog } from "@/components/publish-community-dialog";
import { ShareModal } from "@/components/share-modal";
import { StudioUserNav } from "@/components/studio/studio-user-nav";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCanvasStore } from "@/store/useCanvasStore";
import { cn } from "@/lib/utils";
import { SquarePlayIcon } from "../icons/square-play";
import { MonitorPlayIcon } from "../icons/monitor-play";
function FigmaMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 36" className={className} aria-hidden>
      <path fill="#F24E1E" d="M0 6a6 6 0 0 1 6-6h6v12H6A6 6 0 0 1 0 6Z" />
      <path fill="#FF7262" d="M12 0h6a6 6 0 0 1 0 12h-6V0Z" />
      <path fill="#A259FF" d="M0 18a6 6 0 0 1 6-6h6v12H6a6 6 0 0 1-6-6Z" />
      <path fill="#1ABCFE" d="M18 12a6 6 0 1 0 0 12 6 6 0 1 0 0-12Z" />
      <path fill="#0ACF83" d="M6 36a6 6 0 0 0 6-6v-6H6a6 6 0 0 0 0 12Z" />
    </svg>
  );
}

const menuItem =
  "cursor-pointer gap-2 rounded-md px-3 py-2.5 text-[13px] font-normal focus:bg-muted/50";

type EditorPanelActionsProps = {
  onPreview?: () => void;
  onPhonePreview?: () => void;
  className?: string;
};

export function EditorPanelActions({
  onPreview,
  onPhonePreview,
  className,
}: EditorPanelActionsProps) {
  const { status } = useSession();
  const slides = useCanvasStore((s) => s.slides);
  const [authOpen, setAuthOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportScope, setExportScope] = useState<"all" | "marked">("all");
  const [figmaOpen, setFigmaOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const t = useTranslations("editor");
  const tc = useTranslations("common");

  const requireAuth = (then: () => void) => {
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    then();
  };

  const slideCount = slides.length || 1;

  useEffect(() => {
    const onExport = (event: Event) => {
      const scope = (event as CustomEvent<{ scope?: "all" | "marked" }>).detail?.scope;
      setExportScope(scope === "marked" ? "marked" : "all");
      if (status !== "authenticated") {
        setAuthOpen(true);
        return;
      }
      setExportOpen(true);
    };
    window.addEventListener("editor:export-slides", onExport);
    return () => window.removeEventListener("editor:export-slides", onExport);
  }, [status]);

  return (
    <>
      <div className={cn("flex items-center gap-1.5", className)}>
        <StudioUserNav
          showFeedback
          onCommunity={() => requireAuth(() => setPublishOpen(true))}
        />
        <div data-tour="editorExport" className="flex items-center gap-1.5">
          <DropdownMenu>
            <SidebarTip label={tc("share")} side="bottom">
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                size="sm"
                className="gap-1 rounded-md border-none bg-primary px-3 text-[12px] font-medium text-primary-foreground shadow-none hover:bg-primary/90"
              >
                {tc("share")}
                <ChevronDown className="size-3 opacity-80" />
              </Button>
            </DropdownMenuTrigger>
            </SidebarTip>
            <DropdownMenuContent align="end" sideOffset={8} className="w-56 rounded-2xl p-1.5">
              <DropdownMenuItem
                className={menuItem}
                onSelect={() => requireAuth(() => setShareOpen(true))}
              >
                <ExternalLinkIcon className="size-5 shrink-0" />
                {t("shareLink")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={menuItem}
                onSelect={() => requireAuth(() => setPublishOpen(true))}
              >
                <Globe className="size-5" />
                {t("publishCommunity")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={menuItem}
                onSelect={() =>
                  requireAuth(() => {
                    setExportScope("all");
                    setExportOpen(true);
                  })
                }
              >
                <ArrowUp className="size-5" />
                {t("header.exportPngZipShort", { count: slideCount })}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={menuItem}
                onSelect={() => requireAuth(() => setFigmaOpen(true))}
              >
                <FigmaMark className="h-5 w-[14px]" />
                {t("figmaTransfer")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {(onPreview || onPhonePreview) && (
          <DropdownMenu>
            <SidebarTip label={t("header.preview")} side="bottom">
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="gap-1.5 rounded-md border-none px-2.5 text-muted-foreground shadow-none hover:bg-muted/60 hover:text-foreground"
                aria-label={t("header.preview")}
              >
                <MonitorPlayIcon />
                <ChevronDown className="size-5 opacity-80" />
              </Button>
            </DropdownMenuTrigger>
            </SidebarTip>
            <DropdownMenuContent align="end" sideOffset={8} className="w-52 rounded-2xl p-1.5">
              {onPreview ? (
                <DropdownMenuItem className={menuItem} onSelect={onPreview}>
                  <Play className="size-5" />
                  {t("header.previewCarousel")}
                </DropdownMenuItem>
              ) : null}
              {onPhonePreview ? (
                <DropdownMenuItem className={menuItem} onSelect={onPhonePreview}>
                  <Smartphone className="size-5" />
                  {t("header.previewPhone")}
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
      <ShareModal
        open={shareOpen}
        onOpenChange={setShareOpen}
        onNeedAuth={() => {
          setShareOpen(false);
          setAuthOpen(true);
        }}
      />
      <ExportModal
        open={exportOpen}
        initialScope={exportScope}
        onOpenChange={setExportOpen}
        onNeedAuth={() => {
          setExportOpen(false);
          setAuthOpen(true);
        }}
      />
      <FigmaTransferModal
        open={figmaOpen}
        onOpenChange={setFigmaOpen}
        onNeedAuth={() => {
          setFigmaOpen(false);
          setAuthOpen(true);
        }}
      />
      <PublishCommunityDialog
        open={publishOpen}
        onOpenChange={setPublishOpen}
        onAuthRequired={() => setAuthOpen(true)}
      />
    </>
  );
}
