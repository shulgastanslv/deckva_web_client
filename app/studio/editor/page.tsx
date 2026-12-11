"use client";

import { Suspense, useEffect, useLayoutEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { LeftSidebar, RAIL_SHORTCUTS } from "@/components/canvas/left-sidebar";
import { CanvasToolbar } from "@/components/canvas/canvas-toolbar";
import { CanvasChromeRestore } from "@/components/canvas/canvas-chrome-restore";
import { ElementsToolbar } from "@/components/canvas/elements-toolbar";
import { FocusSlideNav } from "@/components/canvas/focus-slide-nav";
import { CanvasView } from "@/components/canvas/canvas-view";
import { SelectionToolbar } from "@/components/canvas/selection-toolbar";
import { AutoFlowPrompt } from "@/components/canvas/auto-flow-prompt";
import { FillImagesDialog } from "@/components/canvas/fill-images-dialog";
import { PublicSuggestBanner } from "@/components/canvas/public-suggest-banner";
import { RightSidebar } from "@/components/canvas/right-sidebar";
import { PreviewModal } from "@/components/canvas/preview-modal";
import type { NavId } from "@/components/canvas/left-sidebar";
import { EditorPhoneDock } from "@/components/canvas/editor-phone-dock";
import { EditorPhoneSheet } from "@/components/canvas/editor-phone-sheet";
import { EditorPhoneZoom } from "@/components/canvas/editor-phone-zoom";
import { MissingPage } from "@/components/status/missing-page";
import { StudioIntentBootstrap } from "@/components/studio/studio-intent-bootstrap";
import { peekStudioIntent } from "@/lib/studio/pending-intent";

import { useCanvasStore } from "@/store/useCanvasStore";
import { useProject } from "@/hooks/use-project";
import { useAutoSave } from "@/hooks/use-auto-save";
import { useEditorPrefs } from "@/hooks/use-editor-prefs";
import { useIsPhone } from "@/hooks/use-is-phone";
import {
  useCanvasManager,
  useSlidesController,
} from "@/context/canvas-manager";
import { onEditorPanel } from "@/lib/canvas/editor-panel";
import { messages } from "@/lib/messages";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

function ProjectBootstrap({
  onMissingChange,
}: {
  onMissingChange: (missing: boolean) => void;
}) {
  const searchParams = useSearchParams();
  const projectId = searchParams.get("project");
  const { loadProject, persist } = useProject();
  const slidesController = useSlidesController();
  useAutoSave(persist);

  useLayoutEffect(() => {
    if (!projectId) {
      onMissingChange(false);
      return;
    }
    const store = useCanvasStore.getState();
    if (store.currentProjectId === projectId && !store.isLoadingProject) return;
    // Seamless / generate / any seeded create owns the first paint.
    if (store.isGeneratingCarousel) return;
    const intent = peekStudioIntent();
    if (intent?.type === "generate" && intent.projectId === projectId) {
      return;
    }
    store.setCanvasSkeleton(true);
  }, [projectId, onMissingChange]);

  useEffect(() => {
    if (!slidesController) return;
    if (!projectId) {
      onMissingChange(false);
      return;
    }

    const store = useCanvasStore.getState();
    // Already showing this project — don't reload.
    if (store.currentProjectId === projectId && !store.isLoadingProject) {
      onMissingChange(false);
      return;
    }

    // Seeded create (AI, seamless split, …) owns the first load — don't
    // fetch blank slides from the server and wipe the in-memory deck.
    if (store.isGeneratingCarousel) return;
    const intent = peekStudioIntent();
    if (intent?.type === "generate" && intent.projectId === projectId) {
      return;
    }

    let cancelled = false;
    void loadProject(projectId).then((res) => {
      if (cancelled) return;
      if (!res.success) {
        onMissingChange(res.error === messages.errors.projectNotFound);
        return;
      }
      onMissingChange(false);
    });
    return () => {
      cancelled = true;
    };
  }, [projectId, slidesController, loadProject, onMissingChange]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void persist();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [persist]);

  return null;
}

export default function CarouselEditor() {
  const tPanels = useTranslations("editor.panels");
  const tAi = useTranslations("editor.ai");
  const tc = useTranslations("common");
  const isPhone = useIsPhone();
  const [projectMissing, setProjectMissing] = useState(false);
  const [activeNav, setActiveNav] = useState<NavId>("general");
  const { showDotGrid, setShowDotGrid } = useEditorPrefs();
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  // Open on desktop by default; stay collapsed on phone until the dock opens it.
  const [isRightCollapsed, setIsRightCollapsed] = useState(true);
  const [rightDefaultReady, setRightDefaultReady] = useState(false);
  const [rightPanelMode, setRightPanelMode] = useState<"ai" | "props" | null>(
    null,
  );
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewSlideId, setPreviewSlideId] = useState<number>(0);
  const [previewView, setPreviewView] = useState<"slides" | "phone">("slides");
  const [focusMode, setFocusMode] = useState(false);
  const [canvasChrome, setCanvasChrome] = useState(true);
  const [phoneSheet, setPhoneSheet] = useState<"library" | "style" | null>(
    null,
  );
  const showSlideNav = useCanvasStore((s) => s.showSlideNav);
  const selectedObject = useCanvasStore((s) => s.selectedObject);
  const manager = useCanvasManager();

  useEffect(() => {
    if (isPhone === null || rightDefaultReady) return;
    setIsRightCollapsed(isPhone);
    setRightDefaultReady(true);
  }, [isPhone, rightDefaultReady]);

  const openRightPanel = (mode: "ai" | "props") => {
    setCanvasChrome(true);
    setFocusMode(false);
    setIsRightCollapsed(false);
    setRightPanelMode(mode);
    if (isPhone) {
      setPhoneSheet("style");
    }
  };

  useEffect(
    () =>
      onEditorPanel((mode) => {
        setCanvasChrome(true);
        setFocusMode(false);
        setIsRightCollapsed(false);
        setRightPanelMode(mode);
        if (window.matchMedia("(max-width: 767px)").matches) {
          setPhoneSheet("style");
        }
      }),
    [],
  );

  // Desktop: selecting opens the inspector — but never steals an open chat.
  useEffect(() => {
    if (!selectedObject || isPhone !== false) return;
    if (!isRightCollapsed && rightPanelMode === "ai") return;
    openRightPanel("props");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to selection identity
  }, [selectedObject, isPhone]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const el = document.activeElement;
      const typing =
        el instanceof HTMLElement &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT" ||
          el.isContentEditable);
      const editing = manager?.getActiveObject() as {
        isEditing?: boolean;
      } | null;
      if (typing || editing?.isEditing) return;
      if (
        document.querySelector(
          "[role='dialog'][data-state='open'], [data-slot='select-content'], [data-slot='dropdown-menu-content'], [data-slot='popover-content']",
        )
      ) {
        return;
      }

      if (event.key === "Escape" && !event.defaultPrevented) {
        if (phoneSheet) {
          event.preventDefault();
          setPhoneSheet(null);
          return;
        }
        if (manager?.crop.active) return;
        const store = useCanvasStore.getState();
        if (store.eraserActive) {
          event.preventDefault();
          store.setEraserActive(false);
          return;
        }
        if (focusMode) {
          event.preventDefault();
          setFocusMode(false);
        }
        return;
      }

      // Toggle toolbar + sidebars + slide filmstrip (not full focus mode).
      if (
        event.key === "\\" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        if (focusMode) return;
        const phone = window.matchMedia("(max-width: 767px)").matches;
        setCanvasChrome((open) => {
          const next = !open;
          if (next) {
            setIsLeftCollapsed(false);
            // Phone keeps the inspector sheet closed; dock opens it.
            setIsRightCollapsed(phone);
            if (phone) setPhoneSheet(null);
          } else {
            setIsLeftCollapsed(true);
            setIsRightCollapsed(true);
            setPhoneSheet(null);
          }
          return next;
        });
        return;
      }

      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey ||
        event.repeat
      )
        return;
      if (!/^[1-9]$/.test(event.key)) return;
      const next = RAIL_SHORTCUTS[Number(event.key) - 1];
      if (!next) return;
      event.preventDefault();
      setActiveNav(next);
      setIsLeftCollapsed(false);
      if (window.matchMedia("(max-width: 767px)").matches) {
        setPhoneSheet("library");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusMode, manager, phoneSheet]);

  const openPreview = (view: "slides" | "phone") => {
    setPreviewSlideId(useCanvasStore.getState().currentSlideId);
    setPreviewView(view);
    setShowPreviewModal(true);
  };

  const closePhoneSheet = () => setPhoneSheet(null);

  const hideChrome = () => {
    setCanvasChrome(false);
    setIsLeftCollapsed(true);
    setIsRightCollapsed(true);
    setPhoneSheet(null);
  };

  const showChrome = () => {
    setCanvasChrome(true);
    setIsLeftCollapsed(false);
    // Desktop restores the inspector; phone stays closed until dock.
    setIsRightCollapsed(isPhone === true);
    if (isPhone) setPhoneSheet(null);
  };

  const chromeVisible = !focusMode && canvasChrome;

  return (
    <>
      <Suspense fallback={null}>
        <StudioIntentBootstrap />
        <ProjectBootstrap onMissingChange={setProjectMissing} />
      </Suspense>

      {projectMissing ? (
        <MissingPage
          title={tc("projectNotFoundTitle")}
          description={tc("projectNotFoundBody")}
          homeHref="/studio"
          homeLabel={tc("goToStudio")}
        />
      ) : (
        <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-background font-sans text-foreground select-none">
          <div
            className={cn(
              "flex min-h-0 flex-1 bg-muted/20",
              // Room for the floating glass dock on phone
              chromeVisible &&
                "max-md:pb-[calc(4.75rem+env(safe-area-inset-bottom))]",
              "md:gap-3 md:p-3",
            )}
            style={
              showDotGrid
                ? {
                    backgroundImage:
                      "radial-gradient(var(--border) 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }
                : undefined
            }
          >
            {chromeVisible && (
              <EditorPhoneSheet
                open={phoneSheet === "library"}
                title={tPanels("library")}
                onClose={closePhoneSheet}
              >
                <LeftSidebar
                  activeNav={activeNav}
                  setActiveNav={setActiveNav}
                  isLeftCollapsed={isLeftCollapsed}
                  setIsLeftCollapsed={setIsLeftCollapsed}
                  showDotGrid={showDotGrid}
                  setShowDotGrid={setShowDotGrid}
                />
              </EditorPhoneSheet>
            )}

            <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
              <div className="relative flex min-h-0 flex-1">
                <CanvasView
                  slideNav={!focusMode}
                  pageChrome={
                    chromeVisible ? (
                      <CanvasToolbar
                        onHideChrome={hideChrome}
                        onFocus={() => {
                          setPhoneSheet(null);
                          setFocusMode(true);
                        }}
                      />
                    ) : null
                  }
                />
                {focusMode && showSlideNav ? <FocusSlideNav /> : null}
                {focusMode && <SelectionToolbar />}
                {focusMode && (
                  <ElementsToolbar onExit={() => setFocusMode(false)} />
                )}
                {!focusMode && !canvasChrome && (
                  <CanvasChromeRestore onShow={showChrome} />
                )}
                {!focusMode && <AutoFlowPrompt />}
                <FillImagesDialog />
                {!focusMode && !phoneSheet ? <EditorPhoneZoom /> : null}

                {chromeVisible && phoneSheet ? (
                  <button
                    type="button"
                    aria-label={tc("close")}
                    className="absolute inset-0 z-30 md:hidden"
                    onClick={closePhoneSheet}
                  />
                ) : null}
              </div>
            </main>

            {chromeVisible && (
              <EditorPhoneSheet
                open={phoneSheet === "style"}
                title={
                  rightPanelMode === "props" ? tPanels("style") : tAi("button")
                }
                onClose={closePhoneSheet}
                tall
              >
                <RightSidebar
                  isRightCollapsed={isRightCollapsed}
                  setIsRightCollapsed={setIsRightCollapsed}
                  onPreview={() => openPreview("slides")}
                  onPhonePreview={() => openPreview("phone")}
                  panelMode={rightPanelMode}
                  onPanelModeChange={setRightPanelMode}
                />
              </EditorPhoneSheet>
            )}
          </div>

          {chromeVisible && (
            <EditorPhoneDock
              libraryOpen={phoneSheet === "library"}
              styleOpen={phoneSheet === "style" && rightPanelMode === "props"}
              aiOpen={phoneSheet === "style" && rightPanelMode === "ai"}
              onLibrary={() => {
                setIsLeftCollapsed(false);
                setPhoneSheet((current) =>
                  current === "library" ? null : "library",
                );
              }}
              onStyle={() => {
                if (phoneSheet === "style" && rightPanelMode === "props") {
                  setPhoneSheet(null);
                  return;
                }
                openRightPanel("props");
              }}
              onAi={() => {
                if (phoneSheet === "style" && rightPanelMode === "ai") {
                  setPhoneSheet(null);
                  return;
                }
                openRightPanel("ai");
              }}
            />
          )}

          <PreviewModal
            open={showPreviewModal}
            initialSlideId={previewSlideId}
            initialView={previewView}
            onClose={() => setShowPreviewModal(false)}
          />
          {!focusMode ? <PublicSuggestBanner /> : null}
        </div>
      )}
    </>
  );
}
