"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import {
  trashCanvas,
  getCanvas,
  getPublicCanvasMeta,
  renameCanvas,
  saveCanvas,
} from "@/actions/canvas";
import { useInfinityManager } from "@/context/infinity-canvas";
import {
  documentHasSkeletons,
  documentWithoutSkeletons,
} from "@/lib/infinity/build-skeleton-document";
import {
  emptyInfinityDocument,
  isInfinityDocument,
  type InfinityDocument,
} from "@/lib/infinity/types";
import { queryKeys, UrlParam } from "@/lib/keys";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import { emitCanvasesChanged } from "@/store/events";
import { useInfinityStore } from "@/store/useInfinityStore";

function setCanvasInUrl(canvasId: string) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.delete(UrlParam.project);
  url.searchParams.set(UrlParam.canvas, canvasId);
  window.history.replaceState({}, "", url.toString());
}

function notifyCanvasesChanged() {
  emitCanvasesChanged();
}

function documentFromCanvasPayload(payload: {
  canvasJSON?: unknown;
}): InfinityDocument {
  if (isInfinityDocument(payload.canvasJSON)) {
    return payload.canvasJSON;
  }
  return emptyInfinityDocument();
}

export function useInfinityCanvas() {
  const { status } = useSession();
  const manager = useInfinityManager();
  const queryClient = useQueryClient();
  const managerRef = useRef(manager);
  useLayoutEffect(() => {
    managerRef.current = manager;
  }, [manager]);
  const savingRef = useRef(false);

  const loadCanvas = useCallback(async (canvasId: string) => {
    if (!canvasId) return { missing: false as const };
    useInfinityStore.getState().setLoading(true);
    try {
      const result = await queryClient.fetchQuery({
        queryKey: queryKeys.canvases.detail(canvasId),
        queryFn: () => getCanvas(canvasId),
      });
      if (!result.success) {
        const remix = await getPublicCanvasMeta({ id: canvasId });
        useInfinityStore.getState().reset();
        if (remix.success) {
          useInfinityStore.setState({
            remixOffer: {
              id: remix.id,
              title: remix.title,
              authorName: remix.authorName,
            },
          });
        }
        return { missing: true as const };
      }

      let doc = documentFromCanvasPayload(result);
      if (documentHasSkeletons(doc)) {
        doc = documentWithoutSkeletons(doc);
        queryClient.setQueryData(queryKeys.canvases.detail(result.id), {
          ...result,
          canvasJSON: doc,
        });
        void saveCanvas({
          id: result.id,
          canvasJSON: doc,
          title: result.title,
          isPublic: result.isPublic,
        });
      }
      // Prefer setState so Turbopack HMR can't leave a stale store
      // without the renamed setCanvasMeta action.
      useInfinityStore.setState({
        canvasId: result.id,
        canvasTitle: result.title,
        isPublic: result.isPublic,
        isOwner: result.isOwner,
        ownerName: result.ownerName,
        remixOffer: null,
        publishMarks: [],
        publishExcluded: [],
      });
      useInfinityStore.getState().setDocument(doc, false);
      useInfinityStore.getState().markClean();
      const live = managerRef.current ?? manager;
      if (live) {
        try {
          await live.loadDocument(doc);
        } catch (err) {
          reportError(err, messages.errors.loadCanvas);
        }
        // Defer when a generate intent still owns this canvas — bootstrap /
        // generation panel places assets after slides land.
        try {
          const { peekStudioIntent } = await import(
            "@/lib/studio/pending-intent"
          );
          const intent = peekStudioIntent();
          const deferAssets =
            intent?.type === "generate" && intent.canvasId === result.id;
          if (!deferAssets) {
            const { placePendingAssetsOnCanvas } = await import(
              "@/lib/studio/place-pending-assets"
            );
            await placePendingAssetsOnCanvas(live, result.id, doc);
          }
        } catch {
          /* stash miss — non-fatal */
        }
        if (result.isOwner) {
          try {
            const { listCanvasPublishedObjectIds } = await import(
              "@/actions/public-feed"
            );
            const published = await listCanvasPublishedObjectIds({
              canvasId: result.id,
            });
            if (published.success) {
              const { hydratePublishMarks } = await import(
                "@/lib/studio/publish-marks"
              );
              hydratePublishMarks(live, published.objectIds);
            }
          } catch {
            /* unpublished canvas */
          }
        }
      }
      setCanvasInUrl(result.id);
      return { missing: false as const };
    } catch (err) {
      reportError(err, messages.errors.loadCanvas);
      useInfinityStore.getState().reset();
      return { missing: true as const };
    } finally {
      useInfinityStore.getState().setLoading(false);
    }
  }, [manager, queryClient]);

  const persist = useCallback(async () => {
    if (status !== "authenticated") {
      return { success: false as const, error: messages.errors.signIn };
    }
    const store = useInfinityStore.getState();
    if (!store.canvasId) {
      return { success: false as const, error: messages.errors.canvasIdRequired };
    }
    if (!store.isOwner) {
      return { success: false as const, error: messages.errors.canvasNotFound };
    }
    if (savingRef.current) {
      return { success: false as const, error: messages.errors.saveCanvas };
    }

    savingRef.current = true;
    try {
      const canvasJSON =
        manager?.snapshot() ?? store.document ?? emptyInfinityDocument();
      const result = await saveCanvas({
        id: store.canvasId,
        canvasJSON,
        title: store.canvasTitle,
        isPublic: store.isPublic,
      });
      if (result.success === false) {
        toast.error(result.error);
        return { success: false as const, error: result.error };
      }
      // Keep store document aligned with what we persisted (without reseeding chats).
      useInfinityStore.setState({
        document: canvasJSON,
        isDirty: false,
      });
      notifyCanvasesChanged();
      return { success: true as const };
    } catch (err) {
      reportError(err, messages.errors.saveCanvas);
      return { success: false as const, error: messages.errors.saveCanvas };
    } finally {
      savingRef.current = false;
    }
  }, [manager, status]);

  const rename = useCallback(
    async (title: string) => {
      if (status !== "authenticated") return;
      const store = useInfinityStore.getState();
      if (!store.canvasId) return;
      const next = title.trim();
      if (!next) return;

      useInfinityStore.getState().setTitle(next);
      const result = await renameCanvas({ id: store.canvasId, title: next });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      notifyCanvasesChanged();
    },
    [status],
  );

  const remove = useCallback(
    async (canvasId: string) => {
      if (status !== "authenticated") {
        return { success: false as const, error: messages.errors.signIn };
      }
      const result = await trashCanvas(canvasId);
      if (result.success === false) {
        toast.error(result.error);
        return { success: false as const, error: result.error };
      }
      notifyCanvasesChanged();
      return { success: true as const };
    },
    [status],
  );

  return { loadCanvas, persist, rename, remove };
}
