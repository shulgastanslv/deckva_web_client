"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { listCanvases, type CanvasListItem } from "@/actions/canvas";
import { studioCanvasesQueryKey } from "@/lib/keys";
import { useAppSelector } from "@/store/app-hooks";

export { studioCanvasesQueryKey };

export function useUserCanvases(
  enabled: boolean,
  take = 12,
  scope: "active" | "trashed" = "active",
) {
  return useQuery({
    queryKey: [...studioCanvasesQueryKey, scope, take],
    enabled,
    queryFn: async (): Promise<CanvasListItem[]> => {
      const result = await listCanvases({ take, scope });
      if (result.success === false) throw new Error(result.error);
      return result.canvases;
    },
    staleTime: 30_000,
  });
}

/** Invalidate recents when the canvasesChanged Redux event fires. */
export function useInvalidateCanvasesOnEvent() {
  const queryClient = useQueryClient();
  const canvasesChanged = useAppSelector((s) => s.events.canvasesChanged);
  useEffect(() => {
    if (canvasesChanged === 0) return;
    void queryClient.invalidateQueries({ queryKey: studioCanvasesQueryKey });
  }, [canvasesChanged, queryClient]);
}
