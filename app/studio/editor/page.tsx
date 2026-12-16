"use client";

import { Suspense, useLayoutEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { InfinityBottomToolbar } from "@/components/infinity/bottom-toolbar";
import { InfinityCanvasView } from "@/components/infinity/canvas-view";
import { InfinityContextToolbar } from "@/components/infinity/context-toolbar";
import { InfinityGenerationPanel } from "@/components/infinity/generation-panel";
import { InfinityZoomChrome } from "@/components/infinity/zoom-chrome";
import { Header } from "@/components/header";
import { InfinityIntentBootstrap } from "@/components/studio/infinity-intent-bootstrap";
import { MissingPage } from "@/components/status/missing-page";
import { Button } from "@/components/ui/button";
import { PanelRightIcon as PanelRight } from "@/components/icons/panel-right";
import { menuIconClass } from "@/components/studio/ui/sidebar-ui";
import { useInfinityAutoSave } from "@/hooks/use-infinity-auto-save";
import { useInfinityProject } from "@/hooks/use-infinity-project";
import { useInfinityStore } from "@/store/useInfinityStore";
import { messages } from "@/lib/messages";
import { useIsPhone } from "@/hooks/use-is-phone";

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
  const tHeader = useTranslations("infinity.header");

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
    <div className="relative flex h-dvh w-full bg-background">
      <Suspense fallback={null}>
        <ProjectBootstrap onMissingChange={setMissing} />
        <InfinityIntentBootstrap />
      </Suspense>

      <div className="relative min-w-0 flex-1">
        <Header />
        <InfinityCanvasView />
        <InfinityContextToolbar />
        <InfinityBottomToolbar />
        <InfinityZoomChrome />
        {!chatOpen ? (
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="absolute top-3 right-3 z-20 rounded-md bg-muted/60"
            aria-label={tHeader("toggleChat")}
            onClick={() => setChatOpen(true)}
          >
            <PanelRight className={menuIconClass} />
          </Button>
        ) : null}
      </div>

      {chatOpen ? (
        <InfinityGenerationPanel
          className="hidden md:flex"
          onClose={() => setChatOpen(false)}
        />
      ) : null}

      {isPhone && chatOpen ? (
        <div className="absolute inset-0 z-30 flex md:hidden">
          <button
            type="button"
            className="min-w-0 flex-1 bg-foreground/20"
            aria-label="Close"
            onClick={() => setChatOpen(false)}
          />
          <InfinityGenerationPanel
            className="flex w-[min(100%,24rem)]"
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
