"use client";

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { remixCanvas } from "@/actions/canvas";
import { studioEditorPath } from "@/lib/keys";

import { UrlParam } from "@/lib/keys";
import { peekStudioIntent } from "@/lib/studio/pending-intent";
import { markCanvasViewed } from "@/lib/studio/recently-viewed";

import { InfinityBottomToolbar } from "@/components/infinity/bottom-toolbar";
import { InfinityReplacePhotoHost } from "@/components/infinity/replace-photo-host";
import { InfinityCanvasView } from "@/components/infinity/canvas-view";
import { InfinityCanvasContextMenu } from "@/components/infinity/canvas-context-menu";
import { InfinityContextToolbar } from "@/components/infinity/context-toolbar";
import { PublishMarkLayer } from "@/components/infinity/publish-mark-layer";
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
import { useInfinityManager } from "@/context/infinity-canvas";
import { stripLiveSkeletonFrames } from "@/lib/infinity/discard-skeleton-placeholders";
import { useInfinityStore } from "@/store/useInfinityStore";
import { useUiStore } from "@/store/ui";
import { messages } from "@/lib/messages";
import { useIsPhone } from "@/hooks/use-is-phone";
import { cn } from "@/lib/utils";

function CanvasBootstrap({
  onMissingChange,
}: {
  onMissingChange: (missing: boolean) => void;
}) {
  const searchParams = useSearchParams();
  const canvasId =
    searchParams.get(UrlParam.canvas) ?? searchParams.get(UrlParam.project);
  const { loadCanvas, persist } = useInfinityCanvas();
  const manager = useInfinityManager();
  const loadedManagerRef = useRef<typeof manager>(null);
  useInfinityAutoSave(persist);

  useLayoutEffect(() => {
    if (!canvasId) {
      onMissingChange(false);
      loadedManagerRef.current = null;
      useInfinityStore.getState().reset();
      return;
    }
    if (!manager) return;
    markCanvasViewed(canvasId);
    const store = useInfinityStore.getState();
    const alreadyOnThisManager =
      loadedManagerRef.current === manager &&
      store.canvasId === canvasId &&
      !store.isLoading;
    if (alreadyOnThisManager) return;

    loadedManagerRef.current = manager;
    void loadCanvas(canvasId).then((result) => {
      onMissingChange(Boolean(result.missing));
    });
  }, [canvasId, loadCanvas, manager, onMissingChange]);

  return null;
}

const GENERATING_TOAST_ID = "infinity-generating";

function GenerationToast() {
  const t = useTranslations("infinity.generate");
  const manager = useInfinityManager();
  const isGenerating = useInfinityStore((s) => s.isGenerating);
  const canvasRevealed = useInfinityStore((s) => s.canvasRevealed);

  useEffect(() => {
    if (!isGenerating) return;
    stripLiveSkeletonFrames(manager);
    if (!canvasRevealed) return;
    toast.loading(t("generating"), { id: GENERATING_TOAST_ID });
    return () => {
      toast.dismiss(GENERATING_TOAST_ID);
    };
  }, [canvasRevealed, isGenerating, manager, t]);

  return null;
}

function ForeignOrMissingCanvas() {
  const router = useRouter();
  const t = useTranslations("infinity.generate");
  const remixOffer = useInfinityStore((s) => s.remixOffer);
  const [busy, setBusy] = useState(false);
  if (!remixOffer) {
    return (
      <MissingPage
        title={messages.common.canvasNotFoundTitle}
        description={messages.common.canvasNotFoundBody}
        homeHref="/studio"
        homeLabel={messages.common.goToStudio}
      />
    );
  }
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <h1 className="text-[22px] font-semibold tracking-tight text-foreground">
        {remixOffer.title}
      </h1>
      <p className="max-w-md text-[14px] text-muted-foreground">
        {remixOffer.authorName
          ? t("foreignCanvasBy", { name: remixOffer.authorName })
          : t("foreignCanvasHint")}
      </p>
      <Button
        type="button"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          void remixCanvas({ id: remixOffer.id }).then((result) => {
            setBusy(false);
            if (result.success === false) {
              toast.error(result.error);
              return;
            }
            router.push(studioEditorPath(result.id));
          });
        }}
      >
        {t("generateBasedOn")}
      </Button>
    </div>
  );
}

function EditorShell() {
  const [missing, setMissing] = useState(false);
  const isPhone = useIsPhone();
  const chatOpen = useUiStore((s) => s.chatOpen);
  const setChatOpen = useUiStore((s) => s.setChatOpen);
  const canvasRevealed = useInfinityStore((s) => s.canvasRevealed);
  const chatOpenRequest = useInfinityStore((s) => s.chatOpenRequest);
  const chatPage = !canvasRevealed;
  const tGenerate = useTranslations("infinity.generate");
  const showChatPanel = chatPage || (!isPhone && chatOpen);

  useLayoutEffect(() => {
    const intent = peekStudioIntent();
    if (intent?.type === "generate" && intent.flow !== "direct") {
      useInfinityStore.getState().setCanvasRevealed(false);
    }
  }, []);

  useEffect(() => {
    if (chatOpenRequest > 0) setChatOpen(true);
  }, [chatOpenRequest, setChatOpen]);

  if (missing) {
    return <ForeignOrMissingCanvas />;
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
    <div className="relative flex h-dvh w-full overflow-hidden bg-background">
      <Suspense fallback={null}>
        <CanvasBootstrap onMissingChange={setMissing} />
        <InfinityGenerateBootstrap />
      </Suspense>

      {showChatPanel ? (
        <div
          className={cn(
            "z-30 flex min-h-0 flex-col bg-background",
            chatPage
              ? "absolute inset-0 items-center"
              : "relative h-full w-[min(100%,24rem)] shrink-0",
          )}
        >
          {chatPage ? (
            <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex justify-end p-2 sm:p-3">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="pointer-events-auto size-8 rounded-md text-muted-foreground"
                aria-label={tGenerate("expandCanvas")}
                onClick={revealEditor}
              >
                <Minimize className="size-5 stroke-[1.5]" />
              </Button>
            </div>
          ) : null}
          <div
            className={cn(
              "flex min-h-0 w-full flex-1 flex-col",
              chatPage && "mx-auto max-w-2xl px-0 pt-2 sm:px-3 md:px-4",
            )}
          >
            <InfinityGenerationPanel
              variant={chatPage ? "fullscreen" : "sidebar"}
              className={
                chatPage
                  ? "flex h-full w-full min-h-0 bg-transparent"
                  : "flex h-full w-full"
              }
              onClose={chatPage ? undefined : () => setChatOpen(false)}
              onMaximize={chatPage ? undefined : maximizeChat}
              onOpenCanvas={chatPage ? revealEditor : undefined}
            />
          </div>
        </div>
      ) : null}

      <div
        className={cn(
          "relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
          chatPage && "pointer-events-none invisible",
        )}
        aria-hidden={chatPage}
      >
        {!chatPage ? <InfinitySidePanels /> : null}
        {!chatPage ? (
          <Header
            chatOpen={chatOpen}
            onToggleChat={() => setChatOpen((open) => !open)}
          />
        ) : null}
        <GenerationToast />
        <InfinityReplacePhotoHost />

        {/* Canvas stays mounted so generation / reveal keep the same board. */}
        <div className="absolute inset-0 overflow-hidden">
          <InfinityCanvasView />
          {!chatPage ? (
            <>
              <PublishMarkLayer />
              <InfinityContextToolbar />
              <InfinityCanvasContextMenu />
              <InfinityBottomToolbar />
              <InfinityZoomChrome />
            </>
          ) : null}
        </div>
      </div>

      {!chatPage && isPhone && chatOpen ? (
        <div className="absolute inset-0 z-30 flex animate-in fade-in duration-200 md:hidden">
          <InfinityGenerationPanel
            className="flex w-[min(100%,22rem)] shadow-sm"
            onClose={() => setChatOpen(false)}
            onMaximize={maximizeChat}
          />
          <button
            type="button"
            className="min-w-0 flex-1 bg-foreground/20 transition-opacity duration-200"
            aria-label={tGenerate("expandCanvas")}
            onClick={() => setChatOpen(false)}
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
