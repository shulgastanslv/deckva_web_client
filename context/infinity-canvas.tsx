"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { InfinityManager } from "@/lib/infinity/manager";
import { useInfinityStore } from "@/store/useInfinityStore";

type InfinityCanvasContextValue = {
  manager: InfinityManager | null;
  attach: (element: HTMLCanvasElement) => void;
  detach: () => void;
};

const InfinityCanvasContext = createContext<InfinityCanvasContextValue | null>(
  null,
);

export function InfinityCanvasProvider({ children }: { children: ReactNode }) {
  const [manager, setManager] = useState<InfinityManager | null>(null);
  const managerRef = useRef<InfinityManager | null>(null);
  const unsubsRef = useRef<Array<() => void>>([]);

  const detach = useCallback(() => {
    for (const unsub of unsubsRef.current) unsub();
    unsubsRef.current = [];
    managerRef.current?.dispose();
    managerRef.current = null;
    setManager(null);
  }, []);

  const attach = useCallback(
    (element: HTMLCanvasElement) => {
      detach();
      const next = new InfinityManager(element);
      managerRef.current = next;

      const store = useInfinityStore.getState();
      next.setGenerationHistory(store.generationHistory);

      // Skip empty flash while CanvasBootstrap is fetching — loadCanvas owns
      // the first paint. If the store already has a board, hydrate once.
      const shouldHydrate =
        !store.isLoading &&
        (Boolean(store.canvasId) || store.document.objects.length > 0);
      if (shouldHydrate) {
        void next
          .loadDocument(store.document)
          .then(() => {
            useInfinityStore.getState().setHistoryFlags({
              canUndo: next.canUndo(),
              canRedo: next.canRedo(),
            });
          })
          .catch(() => {
            /* Image decode errors must not tear down the editor. */
          });
      }

      unsubsRef.current = [
        next.onChange(() => {
          // Don't clone full canvas JSON into React on every edit — that freezes
          // multi-slide boards. Persist reads a fresh snapshot from the manager.
          useInfinityStore.getState().notifyCanvasMutation();
          useInfinityStore.getState().setHistoryFlags({
            canUndo: next.canUndo(),
            canRedo: next.canRedo(),
          });
        }),
        next.onViewport((viewport) => {
          useInfinityStore.getState().setViewport(viewport);
        }),
        next.onTool((tool) => {
          useInfinityStore.getState().setTool(tool);
        }),
        next.onSelection((kind) => {
          useInfinityStore.getState().setSelectionKind(kind);
        }),
      ];

      setManager(next);
    },
    [detach],
  );

  const value = useMemo(
    () => ({ manager, attach, detach }),
    [manager, attach, detach],
  );

  return (
    <InfinityCanvasContext.Provider value={value}>
      {children}
    </InfinityCanvasContext.Provider>
  );
}

export function useInfinityCanvas() {
  const ctx = useContext(InfinityCanvasContext);
  if (!ctx) {
    throw new Error("useInfinityCanvas must be used within InfinityCanvasProvider");
  }
  return ctx;
}

export function useInfinityManager() {
  return useInfinityCanvas().manager;
}
