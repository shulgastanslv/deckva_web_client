"use client";

import { Suspense, useLayoutEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { InfinityBottomToolbar } from "@/components/infinity/bottom-toolbar";
import { InfinityCanvasView } from "@/components/infinity/canvas-view";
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
  if (!isGenerating) return null;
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

  return (
    <div className="relative flex h-dvh w-full overflow-hidden bg-background">
      <Suspense fallback={null}>
        <CanvasBootstrap onMissingChange={setMissing} />
        <InfinityGenerateBootstrap />
      </Suspense>

      <InfinitySidePanels />

      <div className="relative min-w-0 flex-1">
        <Header
          chatOpen={chatOpen}
          onToggleChat={() => setChatOpen((open) => !open)}
        />
        <GeneratingBanner />
        <InfinityCanvasView />
        <InfinityContextToolbar />
        <InfinityBottomToolbar />
        <InfinityZoomChrome />

        {/* Overlay — keep Fabric buffer size stable (no flex-width resize flash). */}
        <div
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0 z-40 hidden w-[min(100%,24rem)] md:block",
            "transition-transform duration-300 ease-out",
            chatOpen ? "translate-x-0" : "translate-x-full",
          )}
          aria-hidden={!chatOpen}
        >
          <div
            className={cn(
              "pointer-events-auto h-full shadow-sm transition-opacity duration-300 ease-out",
              chatOpen ? "opacity-100 delay-0" : "opacity-0 delay-75",
            )}
          >
            <InfinityGenerationPanel
              className="flex h-full w-full"
              onClose={() => setChatOpen(false)}
            />
          </div>
        </div>
      </div>

      {isPhone && chatOpen ? (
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
