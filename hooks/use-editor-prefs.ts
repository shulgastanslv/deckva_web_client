"use client";

import { useEffect, useRef, useState } from "react";

import {
  applyEditorPrefsToStore,
  editorPrefsFromStore,
  readEditorPrefs,
  writeEditorPrefs,
  type EditorPrefs,
} from "@/lib/editor-prefs";
import { useCanvasStore } from "@/store/useCanvasStore";

/**
 * Hydrate editor settings from cookies and keep the cookie in sync.
 * Returns showDotGrid state (not in the Zustand store).
 */
export function useEditorPrefs() {
  const [showDotGrid, setShowDotGridState] = useState(true);
  const ready = useRef(false);
  const showDotGridRef = useRef(true);

  useEffect(() => {
    const prefs = readEditorPrefs();
    applyEditorPrefsToStore(prefs);
    showDotGridRef.current = prefs.showDotGrid;
    setShowDotGridState(prefs.showDotGrid);
    ready.current = true;

    const unsubscribe = useCanvasStore.subscribe((state, prev) => {
      if (!ready.current) return;
      const changed =
        state.autoSave !== prev.autoSave ||
        state.showAllCanvases !== prev.showAllCanvases ||
        state.showSlideNav !== prev.showSlideNav ||
        state.isGridVisible !== prev.isGridVisible ||
        state.gridColumns !== prev.gridColumns ||
        state.gridRows !== prev.gridRows ||
        state.gridMargin !== prev.gridMargin ||
        state.snapToGrid !== prev.snapToGrid ||
        state.autoFlowEnabled !== prev.autoFlowEnabled ||
        state.autoFlowEdgeTolerance !== prev.autoFlowEdgeTolerance ||
        state.autoFlowPadding !== prev.autoFlowPadding;
      if (!changed) return;
      writeEditorPrefs(editorPrefsFromStore(showDotGridRef.current));
    });

    return unsubscribe;
  }, []);

  const setShowDotGrid = (value: boolean) => {
    showDotGridRef.current = value;
    setShowDotGridState(value);
    if (!ready.current) return;
    writeEditorPrefs(editorPrefsFromStore(value));
  };

  return { showDotGrid, setShowDotGrid } as const;
}

/** Snapshot current prefs (for one-off writes outside the hook). */
export function persistEditorPrefsNow(showDotGrid: boolean): EditorPrefs {
  const prefs = editorPrefsFromStore(showDotGrid);
  writeEditorPrefs(prefs);
  return prefs;
}
