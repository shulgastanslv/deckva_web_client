"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  renameCanvas,
  setCanvasPinned,
  trashCanvas,
  type CanvasListItem,
} from "@/actions/canvas";
import { togglePersonalStyleFavorite } from "@/actions/personal-styles";
import { unwrapAction } from "@/lib/action-result";
import { queryKeys } from "@/lib/keys";

function patchCanvasLists(
  queryClient: ReturnType<typeof useQueryClient>,
  updater: (rows: CanvasListItem[]) => CanvasListItem[],
) {
  queryClient.setQueriesData<CanvasListItem[]>(
    { queryKey: queryKeys.canvases.all },
    (prev) => (prev ? updater(prev) : prev),
  );
}

export function useRenameCanvasMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; title: string }) =>
      unwrapAction(await renameCanvas(input)),
    onMutate: async ({ id, title }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.canvases.all });
      const previous = queryClient.getQueriesData<CanvasListItem[]>({
        queryKey: queryKeys.canvases.all,
      });
      patchCanvasLists(queryClient, (rows) =>
        rows.map((row) => (row.id === id ? { ...row, title } : row)),
      );
      return { previous };
    },
    onError: (_error, _input, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.canvases.all }),
  });
}

export function usePinCanvasMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; pinned: boolean }) =>
      unwrapAction(await setCanvasPinned(input)),
    onMutate: async ({ id, pinned }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.canvases.all });
      const previous = queryClient.getQueriesData<CanvasListItem[]>({
        queryKey: queryKeys.canvases.all,
      });
      patchCanvasLists(queryClient, (rows) =>
        rows.map((row) => (row.id === id ? { ...row, pinned } : row)),
      );
      return { previous };
    },
    onError: (_error, _input, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.canvases.all }),
  });
}

export function useTrashCanvasMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => unwrapAction(await trashCanvas(id)),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.canvases.all });
      const previous = queryClient.getQueriesData<CanvasListItem[]>({
        queryKey: queryKeys.canvases.all,
      });
      patchCanvasLists(queryClient, (rows) => rows.filter((row) => row.id !== id));
      return { previous };
    },
    onError: (_error, _id, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.canvases.all }),
  });
}

export function useTogglePersonalStyleFavoriteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrapAction(await togglePersonalStyleFavorite({ id })),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.styles.personal(),
      }),
  });
}
