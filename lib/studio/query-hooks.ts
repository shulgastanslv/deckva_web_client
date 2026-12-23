"use client";

import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { listMediaAssets, listMediaFolders } from "@/actions/assets";
import { listBrandKits } from "@/actions/brand-kit";
import { getCanvas } from "@/actions/canvas";
import {
  listChatMessages,
  listChatSessions,
  listRecentChats,
} from "@/actions/chat";
import {
  getConnectorDetail,
  getConnectorsAnalytics,
  listConnectors,
} from "@/actions/connectors";
import { listAiMockups, listAiStyles } from "@/actions/generate-canvas";
import {
  MOCKUP_CATALOG,
  mockupsFromUpstream,
} from "@/lib/infinity/mockup-catalog";
import { resolveCatalogStyles } from "@/lib/studio/ai-style-ids";
import { listPersonalStyles } from "@/actions/personal-styles";
import { fetchGoogleFontFamilies } from "@/lib/fonts/google-fonts";
import {
  getPublicFeedItem,
  listPublicCanvasSlides,
  listPublicFeed,
} from "@/actions/public-feed";
import { getProfile } from "@/actions/user";
import { unwrapAction } from "@/lib/action-result";
import { queryKeys } from "@/lib/keys";
import type { ConnectorPeriod } from "@/lib/connectors/types";
import type { PublicFeedKind } from "@/lib/studio/public-feed";

export function usePublicFeedQuery(
  take: number,
  enabled = true,
  kind?: PublicFeedKind,
  mine = false,
) {
  return useQuery({
    queryKey: queryKeys.publicFeed.list({ take, kind, mine }),
    enabled,
    queryFn: async () =>
      unwrapAction(await listPublicFeed({ take, kind, mine })).items,
  });
}

export function usePublicFeedInfiniteQuery(
  take: number,
  enabled = true,
  kind?: PublicFeedKind,
) {
  return useInfiniteQuery({
    queryKey: queryKeys.publicFeed.infinite({ take, kind }),
    enabled,
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrapAction(
        await listPublicFeed({ take, kind, cursor: pageParam }),
      ),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function usePublicFeedItemQuery(
  kind: PublicFeedKind | null,
  id: string | null,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.publicFeed.item(kind ?? "", id ?? ""),
    enabled: enabled && Boolean(kind && id),
    queryFn: async () => {
      const result = await getPublicFeedItem({ kind: kind!, id: id! });
      if (result.success === false) throw new Error(result.error);
      return result.item;
    },
  });
}

export function usePublicCanvasSlidesQuery(
  canvasId: string | null,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.publicFeed.slides(canvasId ?? ""),
    enabled: enabled && Boolean(canvasId),
    queryFn: async () =>
      unwrapAction(await listPublicCanvasSlides({ canvasId: canvasId! })).slides,
  });
}

export function useMediaAssetsQuery(
  enabled: boolean,
  take = 100,
  folderId?: string | null,
) {
  return useQuery({
    queryKey: queryKeys.assets.list({ take, folderId }),
    enabled,
    queryFn: async () =>
      unwrapAction(
        await listMediaAssets(
          folderId === undefined ? { take } : { take, folderId },
        ),
      ).assets,
  });
}

export function useMediaFoldersQuery(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.assets.folders(),
    enabled,
    queryFn: async () => unwrapAction(await listMediaFolders()).folders,
  });
}

export function useBrandKitsQuery(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.brandKits.list(),
    enabled,
    staleTime: 60_000,
    queryFn: async () => unwrapAction(await listBrandKits()).brands,
  });
}

export function useAiStylesQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.styles.ai(),
    enabled,
    staleTime: 5 * 60_000,
    queryFn: async () =>
      resolveCatalogStyles(unwrapAction(await listAiStyles()).styles),
  });
}

export function useAiMockupsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.mockups.list(),
    enabled,
    staleTime: 10 * 60_000,
    queryFn: async () => {
      try {
        return mockupsFromUpstream(unwrapAction(await listAiMockups()).mockups);
      } catch {
        return MOCKUP_CATALOG;
      }
    },
  });
}

export function usePersonalStylesQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.styles.personal(),
    enabled,
    staleTime: 60_000,
    queryFn: async () => unwrapAction(await listPersonalStyles()).styles,
  });
}

export function useConnectorsQuery(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.connectors.list(),
    enabled,
    queryFn: async () => unwrapAction(await listConnectors()).connectors,
  });
}

export function useConnectorsAnalyticsQuery(
  enabled: boolean,
  period: ConnectorPeriod,
  provider?: string,
) {
  return useQuery({
    queryKey: queryKeys.connectors.analytics(
      provider ? `${period}:${provider}` : period,
    ),
    enabled,
    queryFn: async () =>
      unwrapAction(
        await getConnectorsAnalytics({ period, provider }),
      ).analytics,
  });
}

export function useConnectorDetailQuery(enabled: boolean, provider: string) {
  return useQuery({
    queryKey: queryKeys.connectors.detail(provider),
    enabled,
    queryFn: async () => unwrapAction(await getConnectorDetail(provider)),
  });
}

export function useProfileQuery(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.user.profile(),
    enabled,
    staleTime: 60_000,
    queryFn: async () => unwrapAction(await getProfile()),
  });
}

export function useCanvasDetailQuery(canvasId: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.canvases.detail(canvasId ?? ""),
    enabled: enabled && Boolean(canvasId),
    queryFn: async () => unwrapAction(await getCanvas(canvasId!)),
  });
}

export function useChatSessionsQuery(canvasId: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.chats.sessions(canvasId ?? ""),
    enabled: enabled && Boolean(canvasId),
    queryFn: async () =>
      unwrapAction(await listChatSessions({ canvasId: canvasId! })).sessions,
  });
}

export function useChatMessagesQuery(sessionId: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.chats.messages(sessionId ?? ""),
    enabled: enabled && Boolean(sessionId),
    queryFn: async () =>
      unwrapAction(await listChatMessages({ sessionId: sessionId! })).messages,
  });
}

export function useRecentChatsInfiniteQuery(
  enabled: boolean,
  archived: boolean,
  take = 24,
) {
  return useInfiniteQuery({
    queryKey: queryKeys.chats.recent(archived),
    enabled,
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrapAction(
        await listRecentChats({
          take,
          archived,
          cursor: pageParam,
        }),
      ),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useGoogleFontsQuery(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.fonts.google(),
    enabled,
    staleTime: 60 * 60_000,
    gcTime: 24 * 60 * 60_000,
    queryFn: () => fetchGoogleFontFamilies(),
  });
}

export function useInvalidateStudioQueries() {
  const queryClient = useQueryClient();
  return {
    canvases: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.canvases.all }),
    assets: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.all }),
    folders: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.folders() }),
    chats: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.chats.all }),
    publicFeed: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.publicFeed.all }),
    brandKits: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.brandKits.all }),
    connectors: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.connectors.all }),
    styles: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.styles.ai() }),
    personalStyles: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.styles.personal() }),
    profile: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.user.profile() }),
  };
}
