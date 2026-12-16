"use client";

import { Suspense, useLayoutEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { markCanvasViewed } from "@/lib/studio/recently-viewed";

import { InfinityBottomToolbar } from "@/components/infinity/bottom-toolbar";
import { InfinityCanvasView } from "@/components/infinity/canvas-view";
import { InfinityChatHeader } from "@/components/infinity/chat-header";
import { InfinityCanvasContextMenu } from "@/components/infinity/canvas-context-menu";
import { InfinityContextToolbar } from "@/components/infinity/context-toolbar";
import { InfinityGenerationPanel } from "@/components/infinity/generation-panel";
import { InfinitySidePanels } from "@/components/infinity/side-panels";
import { InfinityZoomChrome } from "@/components/infinity/zoom-chrome";
import { Header } from "@/components/infinity/header";
import { InfinityGenerateBootstrap } from "@/components/studio/infinity-generate-bootstrap";
import { MissingPage } from "@/components/status/missing-page";
import { useInfinityAutoSave } from "@/hooks/use-infinity-auto-save";
import { useInfinityCanvas } from "@/hooks/use-infinity-canvas";
import { useInfinityStore } from "@/store/useInfinityStore";
import { messages } from "@/lib/messages";
import { useIsPhone } from "@/hooks/use-is-phone";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";

function CanvasBootstrap({
  onMissingChange,
}: {
  onMissingChange: (missing: boolean) => void;
}) {
  const searchParams = useSearchParams();
  const canvasId =
    searchParams.get("canvas") ?? searchParams.get("project");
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
  /** New carousel: incomplete generation-panel before full editor chrome. */
  const incompleteChat = !canvasRevealed;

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

  return (
    <div className="relative flex h-dvh w-full overflow-hidden bg-background">
      <Suspense fallback={null}>
        <CanvasBootstrap onMissingChange={setMissing} />
        <InfinityGenerateBootstrap />
      </Suspense>

      {!incompleteChat ? <InfinitySidePanels /> : null}

      <div className="relative min-w-0 flex-1">
        {incompleteChat ? (
          <InfinityChatHeader onMaximize={revealEditor} />
        ) : (
          <Header
            chatOpen={chatOpen}
            onToggleChat={() => setChatOpen((open) => !open)}
          />
        )}
        <GeneratingBanner />

        <div
          className={cn(
            "absolute inset-0",
            incompleteChat && "pointer-events-none invisible",
          )}
          aria-hidden={incompleteChat}
        >
          <InfinityCanvasView />
          {!incompleteChat ? (
            <>
              <InfinityContextToolbar />
              <InfinityCanvasContextMenu />
              <InfinityBottomToolbar />
              <InfinityZoomChrome />
            </>
          ) : null}
        </div>

        {/* Same panel: incomplete fullscreen for new carousels, sidebar in full editor. */}
        <div
          className={cn(
            "z-40 bg-background transition-[inset,width,transform,opacity] duration-300 ease-out",
            incompleteChat
              ? "pointer-events-auto absolute inset-x-0 bottom-0 top-14 flex justify-center px-3 pb-3 md:px-6"
              : cn(
                  "pointer-events-none absolute inset-y-0 right-0 hidden w-[min(100%,24rem)] md:block",
                  chatOpen ? "translate-x-0" : "translate-x-full",
                ),
          )}
          aria-hidden={incompleteChat ? false : !chatOpen}
        >
          <div
            className={cn(
              "h-full",
              incompleteChat
                ? "pointer-events-auto w-full max-w-2xl"
                : cn(
                    "pointer-events-auto h-full shadow-sm transition-opacity duration-300 ease-out",
                    chatOpen ? "opacity-100 delay-0" : "opacity-0 delay-75",
                  ),
            )}
          >
            <InfinityGenerationPanel
              variant={incompleteChat ? "fullscreen" : "sidebar"}
              className="flex h-full w-full"
              onClose={incompleteChat ? undefined : () => setChatOpen(false)}
              onStudioGenerateComplete={revealEditor}
            />
          </div>
        </div>
      </div>

      {!incompleteChat && isPhone && chatOpen ? (
        <div className="absolute inset-0 z-30 flex animate-in fade-in duration-200 md:hidden">
          <button
            type="button"
            className="min-w-0 flex-1 bg-foreground/20 transition-opacity duration-200"
            aria-label="Close"
            onClick={() => setChatOpen(false)}
          />
          <InfinityGenerationPanel
            className="flex w-[min(100%,24rem)] shadow-sm"
            onClose={() => setChatOpen(false)}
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
