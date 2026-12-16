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
import { InfinityIntentBootstrap } from "@/components/studio/infinity-intent-bootstrap";
import { MissingPage } from "@/components/status/missing-page";
import { useInfinityAutoSave } from "@/hooks/use-infinity-auto-save";
import { useInfinityProject } from "@/hooks/use-infinity-project";
import { useInfinityStore } from "@/store/useInfinityStore";
import { messages } from "@/lib/messages";
import { useIsPhone } from "@/hooks/use-is-phone";
import { cn } from "@/lib/utils";

function ProjectBootstrap({
  onMissingChange,
}: {
  onMissingChange: (missing: boolean) => void;
}) {
  const searchParams = useSearchParams();
  const projectId = searchParams.get("project");
  const { loadProject, persist } = useInfinityProject();
  useInfinityAutoSave(persist);

  useLayoutEffect(() => {
    if (!projectId) {
      onMissingChange(false);
      useInfinityStore.getState().reset();
      return;
    }
    const store = useInfinityStore.getState();
    if (store.projectId === projectId && !store.isLoading) return;

    void loadProject(projectId).then((result) => {
      onMissingChange(Boolean(result.missing));
    });
  }, [projectId, loadProject, onMissingChange]);

  return null;
}

function EditorShell() {
  const [missing, setMissing] = useState(false);
  const isPhone = useIsPhone();
  const [chatOpen, setChatOpen] = useState(true);

  if (missing) {
    return (
      <MissingPage
        title={messages.common.projectNotFoundTitle}
        description={messages.common.projectNotFoundBody}
        homeHref="/studio"
        homeLabel={messages.common.goToStudio}
      />
    );
  }

  return (
    <div className="relative flex h-dvh w-full overflow-hidden bg-background">
      <Suspense fallback={null}>
        <ProjectBootstrap onMissingChange={setMissing} />
        <InfinityIntentBootstrap />
      </Suspense>

      <InfinitySidePanels />

      <div className="relative min-w-0 flex-1">
        <Header
          chatOpen={chatOpen}
          onToggleChat={() => setChatOpen((open) => !open)}
        />
        <InfinityCanvasView />
        <InfinityContextToolbar />
        <InfinityBottomToolbar />
        <InfinityZoomChrome />
      </div>

      <div
        className={cn(
          "hidden h-full shrink-0 overflow-hidden transition-[width,opacity] duration-300 ease-out md:block",
          chatOpen ? "w-[min(100%,24rem)] opacity-100 delay-0" : "w-0 opacity-0 delay-75",
        )}
        aria-hidden={!chatOpen}
      >
        <InfinityGenerationPanel
          className="flex h-full w-[min(100%,24rem)]"
          onClose={() => setChatOpen(false)}
        />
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
