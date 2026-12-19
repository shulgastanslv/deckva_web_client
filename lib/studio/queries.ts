"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { listCanvases, type CanvasListItem } from "@/actions/canvas";
import { queryKeys, studioCanvasesQueryKey } from "@/lib/keys";
import { useBusEvent } from "@/store/events";

export { studioCanvasesQueryKey };

export function useUserCanvases(
  enabled: boolean,
  take = 12,
  scope: "active" | "trashed" = "active",
) {
  return useQuery({
    queryKey: queryKeys.canvases.list(scope, take),
    enabled,
    queryFn: async (): Promise<CanvasListItem[]> => {
      const result = await listCanvases({ take, scope });
      if (result.success === false) throw new Error(result.error);
      return result.canvases;
    },
    staleTime: 30_000,
  });
}

/** Invalidate recents when the canvasesChanged event fires. */
export function useInvalidateCanvasesOnEvent() {
  const queryClient = useQueryClient();
  useBusEvent("canvasesChanged", () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.canvases.all });
  });
}
