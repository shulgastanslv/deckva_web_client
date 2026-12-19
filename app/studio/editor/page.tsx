"use client";

import { Suspense, useEffect, useLayoutEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { UrlParam } from "@/lib/keys";
import { markCanvasViewed } from "@/lib/studio/recently-viewed";

import { InfinityBottomToolbar } from "@/components/infinity/bottom-toolbar";
import { InfinityReplacePhotoHost } from "@/components/infinity/replace-photo-host";
import { InfinityCanvasView } from "@/components/infinity/canvas-view";
import { InfinityCanvasContextMenu } from "@/components/infinity/canvas-context-menu";
import { InfinityContextToolbar } from "@/components/infinity/context-toolbar";
import { InfinityGenerationPanel } from "@/components/infinity/generation-panel";
import { InfinitySidePanels } from "@/components/infinity/side-panels";
import { InfinityZoomChrome } from "@/components/infinity/zoom-chrome";
import { Header } from "@/components/infinity/header";
import { MinimizeIcon as Minimize } from "@/components/icons/minimize";
import { InfinityGenerateBootstrap } from "@/components/studio/infinity-generate-bootstrap";
import { MissingPage } from "@/components/status/missing-page";
import { Button } from "@/components/ui/button";
import { useInfinityAutoSave } from "@/hooks/use-infinity-auto-save";
import { useInfinityCanvas } from "@/hooks/use-infinity-canvas";
import { useInfinityStore } from "@/store/useInfinityStore";
import { messages } from "@/lib/messages";
import { useIsPhone } from "@/hooks/use-is-phone";
import { cn } from "@/lib/utils";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";

function CanvasBootstrap({
  onMissingChange,
}: {
  onMissingChange: (missing: boolean) => void;
}) {
  const searchParams = useSearchParams();
  const canvasId =
    searchParams.get(UrlParam.canvas) ?? searchParams.get(UrlParam.project);
  const { loadCanvas, persist } = useInfinityCanvas();
  useInfinityAutoSave(persist);

  useLayoutEffect(() => {
    if (!canvasId) {
      onMissingChange(false);
      useInfinityStore.getState().reset();
      return;
    }
    markCanvasViewed(canvasId);
    const store = useInfinityStore.getState();
    if (store.canvasId === canvasId && !store.isLoading) return;

    void loadCanvas(canvasId).then((result) => {
      onMissingChange(Boolean(result.missing));
    });
  }, [canvasId, loadCanvas, onMissingChange]);

  return null;
}

function GeneratingBanner() {
  const t = useTranslations("studio.prompt");
  const isGenerating = useInfinityStore((s) => s.isGenerating);
  const canvasRevealed = useInfinityStore((s) => s.canvasRevealed);
  if (!isGenerating || !canvasRevealed) return null;
  return (
    <div className="pointer-events-none absolute top-16 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-md bg-background/90 px-3.5 py-2 text-[13px] text-foreground shadow-sm dark:border dark:border-border/50">
      <Loader2 className="size-4 animate-spin stroke-[1.5] text-muted-foreground" />
      {t("generating")}
    </div>
  );
}

function EditorShell() {
  const [missing, setMissing] = useState(false);
  const isPhone = useIsPhone();
  const [chatOpen, setChatOpen] = useState(true);
  const canvasRevealed = useInfinityStore((s) => s.canvasRevealed);
  const chatOpenRequest = useInfinityStore((s) => s.chatOpenRequest);
  const chatPage = !canvasRevealed;
  const tGenerate = useTranslations("infinity.generate");

  useEffect(() => {
    if (chatOpenRequest > 0) setChatOpen(true);
  }, [chatOpenRequest]);

  if (missing) {
    return (
      <MissingPage
        title={messages.common.canvasNotFoundTitle}
        description={messages.common.canvasNotFoundBody}
        homeHref="/studio"
        homeLabel={messages.common.goToStudio}
      />
    );
  }

  const revealEditor = () => {
    useInfinityStore.getState().setCanvasRevealed(true);
    setChatOpen(true);
  };

  const maximizeChat = () => {
    useInfinityStore.getState().setCanvasRevealed(false);
    setChatOpen(true);
  };

  return (
    <div
      className={cn(
        "relative flex h-dvh w-full overflow-hidden bg-background",
        chatPage && "flex-col",
      )}
    >
      <Suspense fallback={null}>
        <CanvasBootstrap onMissingChange={setMissing} />
        <InfinityGenerateBootstrap />
      </Suspense>

      {!chatPage ? <InfinitySidePanels /> : null}

      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        {!chatPage ? (
          <Header
            chatOpen={chatOpen}
            onToggleChat={() => setChatOpen((open) => !open)}
          />
        ) : null}
        <GeneratingBanner />
        <InfinityReplacePhotoHost />

        {/* Canvas stays mounted so generation / reveal keep the same board. */}
        <div
          className={cn(
            "absolute inset-0",
            chatPage && "pointer-events-none invisible",
          )}
          aria-hidden={chatPage}
        >
          <InfinityCanvasView />
          {!chatPage ? (
            <>
              <InfinityContextToolbar />
              <InfinityCanvasContextMenu />
              <InfinityBottomToolbar />
              <InfinityZoomChrome />
            </>
          ) : null}
        </div>

        {chatPage ? (
          <>
            <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex justify-end p-2 sm:p-3">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="pointer-events-auto size-8 rounded-md text-muted-foreground"
                aria-label={tGenerate("minimizeChat")}
                onClick={revealEditor}
              >
                <Minimize className="size-5 stroke-[1.5]" />
              </Button>
            </div>
            <div className="relative z-30 mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col px-0 pt-2 sm:px-3 md:px-4">
              <InfinityGenerationPanel
                variant="fullscreen"
                className="flex h-full w-full min-h-0 bg-transparent"
                onOpenCanvas={revealEditor}
              />
            </div>
          </>
        ) : (
          <div
            className={cn(
              "pointer-events-none absolute inset-y-0 right-0 z-40 hidden w-[min(100%,22rem)] bg-background transition-transform duration-300 ease-out md:block",
              chatOpen ? "translate-x-0" : "translate-x-full",
            )}
            aria-hidden={!chatOpen}
          >
            <div
              className={cn(
                "pointer-events-auto h-full transition-opacity duration-300 ease-out",
                chatOpen ? "opacity-100 delay-0" : "opacity-0 delay-75",
              )}
            >
              <InfinityGenerationPanel
                variant="sidebar"
                className="flex h-full w-full"
                onClose={() => setChatOpen(false)}
                onMaximize={maximizeChat}
              />
            </div>
          </div>
        )}
      </div>

      {!chatPage && isPhone && chatOpen ? (
        <div className="absolute inset-0 z-30 flex animate-in fade-in duration-200 md:hidden">
          <button
            type="button"
            className="min-w-0 flex-1 bg-foreground/20 transition-opacity duration-200"
            aria-label="Close"
            onClick={() => setChatOpen(false)}
          />
          <InfinityGenerationPanel
            className="flex w-[min(100%,22rem)] shadow-sm"
            onClose={() => setChatOpen(false)}
            onMaximize={maximizeChat}
          />
        </div>
      ) : null}
    </div>
  );
}

export default function StudioEditorPage() {
  return (
    <Suspense fallback={null}>
      <EditorShell />
    </Suspense>
  );
}
