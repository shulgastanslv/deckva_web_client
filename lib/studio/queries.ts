"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { listCanvases, type CanvasListItem } from "@/actions/canvas";

export const studioCanvasesQueryKey = ["studio", "canvases"] as const;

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

/** Invalidate recents when editor/home dispatches `core:canvases-changed`. */
export function useInvalidateCanvasesOnEvent() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const onChange = () => {
      void queryClient.invalidateQueries({ queryKey: studioCanvasesQueryKey });
    };
    window.addEventListener("core:canvases-changed", onChange);
    return () => window.removeEventListener("core:canvases-changed", onChange);
  }, [queryClient]);
}
