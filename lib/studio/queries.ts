"use client";

import {
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  deleteNotification,
  listMyNotifications,
  markNotificationsRead,
  toggleNotificationRead,
  type NotificationItem,
} from "@/actions/admin";
import { getGenerationStatus } from "@/actions/ai";
import { listCommunityProjects } from "@/actions/community";
import {
  listMediaAssets,
  listSystemAssets,
} from "@/actions/assets";
import {
  getConnectorsAnalytics,
  listConnectors,
  listGoogleDriveFilesAction,
} from "@/actions/connectors";
import { getUserFolders } from "@/actions/folders";
import { getActiveOrganization, getUserOrganizations } from "@/actions/organizations";
import {
  getUserProjects,
  type ProjectListItem,
} from "@/actions/projects";
import { getProfile } from "@/actions/user";
import type { CommunitySortId } from "@/lib/community/categories";
import { messages } from "@/lib/messages";
import type { GenerationEntitlement, GenerationUsageOverview } from "@/lib/studio/generations";

type ProjectsCache = { success: true; projects: ProjectListItem[] };

/** Shared TanStack Query keys for studio reads. */
export const studioKeys = {
  activeOrganization: ["studio", "active-organization"] as const,
  organizations: ["studio", "organizations"] as const,
  folders: ["studio", "folders"] as const,
  projectsRoot: ["studio", "projects"] as const,
  projects: (folderId = "", trashed = false) =>
    ["studio", "projects", folderId, trashed ? "trash" : "active"] as const,
  notifications: ["studio", "notifications"] as const,
  profile: ["studio", "profile"] as const,
  generationStatus: ["studio", "generation-status"] as const,
  aiModels: ["studio", "ai-models"] as const,
  connectors: ["studio", "connectors"] as const,
  connectorsAnalytics: ["studio", "connectors", "analytics"] as const,
  mediaAssetsRoot: ["studio", "media-assets"] as const,
  mediaAssets: (query = "", tag = "") =>
    ["studio", "media-assets", query, tag] as const,
  systemAssetsRoot: ["studio", "system-assets"] as const,
  systemAssets: (query = "") => ["studio", "system-assets", query] as const,
  googleDriveFilesRoot: ["studio", "google-drive-files"] as const,
  googleDriveFiles: (query = "") =>
    ["studio", "google-drive-files", query] as const,
  communityRoot: ["studio", "community"] as const,
  communityList: (filters: {
    search?: string;
    category?: string;
    categories?: string[];
    aspectRatio?: string;
    sort?: CommunitySortId;
    bookmarked?: boolean;
  }) =>
    [
      "studio",
      "community",
      "list",
      filters.search ?? "",
      filters.category ?? "all",
      (filters.categories ?? []).slice().sort().join(",") || "all",
      filters.aspectRatio ?? "all",
      filters.sort ?? "newest",
      filters.bookmarked ? "starred" : "all",
    ] as const,
};

export const studioStaleTime = {
  stable: 30_000,
  projects: 0,
  notifications: 5_000,
  generationStatus: 15_000,
  aiModels: 5 * 60_000,
  connectors: 30_000,
  community: 20_000,
} as const;

export function createStudioQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      },
    },
  });
}

type SuccessOf<T> = Extract<T, { success: true }>;

/**
 * Failed server results are thrown so TanStack Query does not keep them as fresh data.
 * The next read hits the server again. In-flight calls still share one request.
 */
export async function readStudioResult<T extends { success: boolean }>(
  load: () => Promise<T>,
): Promise<SuccessOf<T>> {
  const result = await load();
  if (!result.success) {
    const error =
      "error" in result &&
      typeof (result as { error?: unknown }).error === "string" &&
      (result as { error: string }).error
        ? (result as { error: string }).error
        : messages.errors.generic;
    throw new Error(error);
  }
  return result as SuccessOf<T>;
}

export function useActiveOrganization(enabled: boolean) {
  return useQuery({
    queryKey: studioKeys.activeOrganization,
    queryFn: () => readStudioResult(() => getActiveOrganization()),
    staleTime: studioStaleTime.stable,
    enabled,
  });
}

export function useUserOrganizations(enabled: boolean) {
  return useQuery({
    queryKey: studioKeys.organizations,
    queryFn: () => readStudioResult(() => getUserOrganizations()),
    staleTime: studioStaleTime.stable,
    enabled,
  });
}

export function useUserFolders(enabled: boolean) {
  return useQuery({
    queryKey: studioKeys.folders,
    queryFn: () => readStudioResult(() => getUserFolders()),
    staleTime: studioStaleTime.stable,
    enabled,
  });
}

export function useUserProjects(
  folderId: string,
  enabled: boolean,
  options?: { trashed?: boolean },
) {
  const trashed = options?.trashed === true;
  return useQuery({
    queryKey: studioKeys.projects(folderId, trashed),
    queryFn: () =>
      readStudioResult(() =>
        getUserProjects(
          trashed
            ? { trashed: true }
            : folderId
              ? { folderId }
              : undefined,
        ),
      ),
    staleTime: studioStaleTime.projects,
    enabled,
  });
}

export function useMyNotifications(enabled: boolean) {
  return useQuery({
    queryKey: studioKeys.notifications,
    queryFn: () => readStudioResult(() => listMyNotifications()),
    staleTime: studioStaleTime.notifications,
    refetchInterval: enabled ? 12_000 : false,
    refetchOnWindowFocus: true,
    enabled,
    refetchOnReconnect: true,
  });
}

export function useMyProfile(enabled: boolean) {
  return useQuery({
    queryKey: studioKeys.profile,
    queryFn: () => readStudioResult(() => getProfile()),
    staleTime: studioStaleTime.stable,
    enabled,
  });
}

/** Throws (not `{ success }`) — wrap without `readStudioResult`. */
export function useGenerationStatus(enabled: boolean) {
  return useQuery({
    queryKey: studioKeys.generationStatus,
    queryFn: () => getGenerationStatus(),
    staleTime: studioStaleTime.generationStatus,
    refetchOnWindowFocus: true,
    enabled,
  });
}

const STATIC_AI_MODELS = {
  models: [
    {
      modelId: "google/gemini-2.5-flash-lite",
      displayName: "Gemini Flash Lite",
      tier: "standard" as const,
      openRouterSlug: "google/gemini-2.5-flash-lite",
      enabled: true,
    },
  ],
};

/** Single hardcoded model — catalog endpoint removed with CORA. */
export function useAiModels(enabled = true) {
  return useQuery({
    queryKey: studioKeys.aiModels,
    queryFn: async () => STATIC_AI_MODELS,
    staleTime: Infinity,
    enabled,
  });
}

export function useConnectors(enabled = true) {
  return useQuery({
    queryKey: studioKeys.connectors,
    queryFn: () => readStudioResult(() => listConnectors()),
    staleTime: studioStaleTime.connectors,
    enabled,
  });
}

export function useMediaAssets(
  filters: { query?: string; tag?: string } = {},
  enabled = true,
) {
  const query = filters.query?.trim() ?? "";
  const tag = filters.tag?.trim() ?? "";
  return useQuery({
    queryKey: studioKeys.mediaAssets(query, tag),
    queryFn: () =>
      readStudioResult(() =>
        listMediaAssets({
          query: query || undefined,
          tag: tag || undefined,
        }),
      ),
    staleTime: studioStaleTime.projects,
    enabled,
  });
}

export function useSystemAssets(query = "", enabled = true) {
  const q = query.trim();
  return useQuery({
    queryKey: studioKeys.systemAssets(q),
    queryFn: () =>
      readStudioResult(() => listSystemAssets({ query: q || undefined })),
    staleTime: studioStaleTime.stable,
    enabled,
  });
}

export function useGoogleDriveFiles(query = "", enabled = true) {
  const q = query.trim();
  return useQuery({
    queryKey: studioKeys.googleDriveFiles(q),
    queryFn: async () => {
      const result = await listGoogleDriveFilesAction({
        query: q || undefined,
      });
      if (!result.success) {
        throw new Error(messages.errors.loadAssets);
      }
      return result;
    },
    staleTime: studioStaleTime.connectors,
    enabled,
  });
}

export function invalidateStudioMediaAssets(client: QueryClient) {
  return client.invalidateQueries({ queryKey: studioKeys.mediaAssetsRoot });
}

export function invalidateStudioGoogleDriveFiles(client: QueryClient) {
  return client.invalidateQueries({
    queryKey: studioKeys.googleDriveFilesRoot,
  });
}

export function useConnectorsAnalytics(enabled = true) {
  return useQuery({
    queryKey: studioKeys.connectorsAnalytics,
    queryFn: () => readStudioResult(() => getConnectorsAnalytics()),
    staleTime: studioStaleTime.connectors,
    enabled,
  });
}

export function useCommunityProjects(
  filters: {
    search?: string;
    category?: string;
    categories?: string[];
    aspectRatio?: string;
    sort?: CommunitySortId;
    bookmarked?: boolean;
  },
  enabled: boolean,
) {
  return useQuery({
    queryKey: studioKeys.communityList(filters),
    queryFn: () =>
      readStudioResult(() =>
        listCommunityProjects({
          search: filters.search || undefined,
          category: filters.category,
          categories: filters.categories,
          aspectRatio: filters.aspectRatio,
          sort: filters.sort,
          bookmarked: filters.bookmarked || undefined,
        }),
      ),
    staleTime: studioStaleTime.community,
    enabled,
  });
}

export function fetchGenerationStatus(client: QueryClient) {
  return client.fetchQuery({
    queryKey: studioKeys.generationStatus,
    queryFn: () => getGenerationStatus(),
    staleTime: studioStaleTime.generationStatus,
  });
}

export function fetchActiveOrganization(client: QueryClient) {
  return client.fetchQuery({
    queryKey: studioKeys.activeOrganization,
    queryFn: () => readStudioResult(() => getActiveOrganization()),
    staleTime: studioStaleTime.stable,
  });
}

export function fetchUserProjects(
  client: QueryClient,
  folderId = "",
  options?: { trashed?: boolean },
) {
  const trashed = options?.trashed === true;
  return client.fetchQuery({
    queryKey: studioKeys.projects(folderId, trashed),
    queryFn: () =>
      readStudioResult(() =>
        getUserProjects(
          trashed
            ? { trashed: true }
            : folderId
              ? { folderId }
              : undefined,
        ),
      ),
    staleTime: studioStaleTime.projects,
  });
}

export function fetchMyNotifications(client: QueryClient) {
  return client.fetchQuery({
    queryKey: studioKeys.notifications,
    queryFn: () => readStudioResult(() => listMyNotifications()),
    staleTime: studioStaleTime.notifications,
  });
}

export function invalidateStudioProjects(client: QueryClient) {
  return client.invalidateQueries({
    queryKey: studioKeys.projectsRoot,
    refetchType: "active",
  });
}

/** Drop a project from every projects query (delete / trash / move out of view). */
export function removeStudioProjectFromCache(
  client: QueryClient,
  projectId: string,
) {
  client.setQueriesData<ProjectsCache>(
    { queryKey: studioKeys.projectsRoot },
    (current) => {
      if (!current?.projects) return current;
      const projects = current.projects.filter((p) => p.id !== projectId);
      if (projects.length === current.projects.length) return current;
      return { ...current, projects };
    },
  );
}

/**
 * After a folder move: update folderId in “all” lists, drop from folder
 * lists that no longer match. No full reload needed.
 */
export function patchStudioProjectFolderInCache(
  client: QueryClient,
  projectId: string,
  folderId: string | null,
) {
  for (const [key, current] of client.getQueriesData<ProjectsCache>({
    queryKey: studioKeys.projectsRoot,
  })) {
    if (!current?.projects) continue;
    const scopeFolder = typeof key[2] === "string" ? key[2] : "";
    const inTrash = key[3] === "trash";
    if (inTrash) continue;

    const nextProjects = current.projects.flatMap((p) => {
      if (p.id !== projectId) return [p];
      // Folder-scoped list: leave when destination differs.
      if (scopeFolder && scopeFolder !== (folderId ?? "")) return [];
      return [{ ...p, folderId }];
    });
    if (
      nextProjects.length === current.projects.length &&
      nextProjects.every((p, i) => p === current.projects[i])
    ) {
      continue;
    }
    client.setQueryData<ProjectsCache>(key, { ...current, projects: nextProjects });
  }
}

export function invalidateStudioOrganizations(client: QueryClient) {
  return Promise.all([
    client.invalidateQueries({ queryKey: studioKeys.organizations }),
    client.invalidateQueries({ queryKey: studioKeys.activeOrganization }),
  ]);
}

export function invalidateStudioFolders(client: QueryClient) {
  return client.invalidateQueries({ queryKey: studioKeys.folders });
}

export function invalidateStudioOrgScope(client: QueryClient) {
  return Promise.all([
    invalidateStudioOrganizations(client),
    invalidateStudioFolders(client),
    invalidateStudioProjects(client),
  ]);
}

export function invalidateStudioProfile(client: QueryClient) {
  return client.invalidateQueries({ queryKey: studioKeys.profile });
}

export function invalidateStudioNotifications(client: QueryClient) {
  return client.invalidateQueries({ queryKey: studioKeys.notifications });
}

export function invalidateStudioGenerationStatus(client: QueryClient) {
  return client.invalidateQueries({ queryKey: studioKeys.generationStatus });
}

export function invalidateStudioConnectors(client: QueryClient) {
  return Promise.all([
    client.invalidateQueries({ queryKey: studioKeys.connectors }),
    client.invalidateQueries({ queryKey: studioKeys.connectorsAnalytics }),
  ]);
}

export function invalidateStudioCommunity(client: QueryClient) {
  return client.invalidateQueries({ queryKey: studioKeys.communityRoot });
}

/** Project lists and the community feed both change when visibility flips. */
export function signalProjectVisibilityChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("core:projects-changed"));
  window.dispatchEvent(new CustomEvent("core:community-changed"));
}

export function patchGenerationEntitlement(
  client: QueryClient,
  entitlement: Partial<GenerationEntitlement>,
) {
  client.setQueryData<GenerationUsageOverview>(
    studioKeys.generationStatus,
    (current) => {
      if (!current) return current;
      return {
        ...current,
        entitlement: {
          ...current.entitlement,
          ...entitlement,
        },
      };
    },
  );
}

export function useInvalidateStudioProjects() {
  const client = useQueryClient();
  return () => invalidateStudioProjects(client);
}

export function useInvalidateStudioCommunity() {
  const client = useQueryClient();
  return () => invalidateStudioCommunity(client);
}

export type NotificationCache = {
  success: true;
  items: NotificationItem[];
  unread: number;
  nextCursor: string | null;
};

function patchNotificationCache(
  client: QueryClient,
  updater: (items: NotificationItem[]) => NotificationItem[],
) {
  client.setQueryData<NotificationCache>(studioKeys.notifications, (current) => {
    if (!current) return current;
    const items = updater(current.items);
    return {
      ...current,
      items,
      unread: items.filter((item) => !item.read).length,
      nextCursor: current.nextCursor ?? null,
    };
  });
}

/** Keep the open panel marked read, and force the next list read to hit the server. */
export function markNotificationCacheRead(client: QueryClient) {
  client.setQueryData<NotificationCache>(studioKeys.notifications, (current) => {
    if (!current) return current;
    return {
      ...current,
      unread: 0,
      nextCursor: current.nextCursor ?? null,
      items: current.items.map((item) => ({ ...item, read: true })),
    };
  });
  void client.invalidateQueries({
    queryKey: studioKeys.notifications,
    refetchType: "none",
  });
}

/** Optimistic inbox edits stay in the query cache (no local useEffect sync). */
export function setNotificationInboxSnapshot(
  client: QueryClient,
  nextIds: Array<{ id: string; read?: boolean }>,
) {
  patchNotificationCache(client, (rows) => {
    const byId = new Map(rows.map((row) => [row.id, row]));
    const next: NotificationItem[] = [];
    for (const row of nextIds) {
      const prev = byId.get(row.id);
      if (!prev) continue;
      next.push({
        ...prev,
        read: row.read !== undefined ? Boolean(row.read) : prev.read,
      });
    }
    return next;
  });
}

export function useNotificationReadMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ ids, read }: { ids: string[]; read: boolean }) => {
      if (ids.length > 1 && read) {
        await readStudioResult(() => markNotificationsRead());
        return { mode: "all" as const };
      }
      await Promise.all(
        ids.map((id) => readStudioResult(() => toggleNotificationRead(id, read))),
      );
      return { mode: "ids" as const, ids, read };
    },
    onMutate: async ({ ids, read }) => {
      await client.cancelQueries({ queryKey: studioKeys.notifications });
      const previous = client.getQueryData<NotificationCache>(
        studioKeys.notifications,
      );
      patchNotificationCache(client, (rows) =>
        rows.map((item) =>
          ids.includes(item.id) ? { ...item, read } : item,
        ),
      );
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) {
        client.setQueryData(studioKeys.notifications, context.previous);
      }
    },
    onSuccess: (result) => {
      if (result.mode === "all") {
        markNotificationCacheRead(client);
        return;
      }
    },
    onSettled: () => {
      void invalidateStudioNotifications(client);
    },
  });
}

export function useNotificationArchiveMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(
        ids.map((id) => readStudioResult(() => deleteNotification(id))),
      );
    },
    onMutate: async (ids) => {
      await client.cancelQueries({ queryKey: studioKeys.notifications });
      const previous = client.getQueryData<NotificationCache>(
        studioKeys.notifications,
      );
      patchNotificationCache(client, (rows) =>
        rows.filter((item) => !ids.includes(item.id)),
      );
      return { previous };
    },
    onError: (_error, _ids, context) => {
      if (context?.previous) {
        client.setQueryData(studioKeys.notifications, context.previous);
      }
    },
    onSettled: () => {
      void invalidateStudioNotifications(client);
    },
  });
}

export function useNotificationLoadMoreMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (cursor: string) =>
      readStudioResult(() => listMyNotifications({ cursor })),
    onSuccess: (page) => {
      client.setQueryData<NotificationCache>(
        studioKeys.notifications,
        (current) => {
          const seen = new Set((current?.items ?? []).map((item) => item.id));
          const appended = page.items.filter((item) => !seen.has(item.id));
          return {
            success: true,
            items: [...(current?.items ?? []), ...appended],
            unread: page.unread,
            nextCursor: page.nextCursor,
          };
        },
      );
    },
  });
}
