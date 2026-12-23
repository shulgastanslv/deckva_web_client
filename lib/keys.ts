/** Typed keys for storage, cookies, headers, ids, URL params, and app events. */

export const LocalStorageKey = {
  publicSuggest: "deckva_public_suggest",
  notifyPrefs: "deckva_notify_prefs",
  imageMoreCropSeen: "deckva-image-more-crop-seen",
  publicWorkFavorites: "deckva-public-work-favorites",
  generationPrefs: "deckva.generationPrefs.v1",
  studioSidebarCollapsed: "deckva-studio-sidebar-collapsed",
  recentlyViewedCanvases: "deckva:recently-viewed-canvases",
  favoriteAssets: "deckva:favorite-assets",
  collapsibleGroupPrefix: "group-",
  theme: "deckva.theme",
  onboarding: "deckva.onboarding.v1",
} as const;

export type LocalStorageKeyName = {
  [K in keyof typeof LocalStorageKey]: K extends "collapsibleGroupPrefix"
    ? never
    : (typeof LocalStorageKey)[K];
}[keyof typeof LocalStorageKey];

export function collapsibleGroupStorageKey(id: string): `group-${string}` {
  return `${LocalStorageKey.collapsibleGroupPrefix}${id}`;
}

export const SessionStorageKey = {
  pendingAssetIds: "deckva_pending_asset_ids",
  pendingAgentFiles: "deckva_pending_agent_files",
  studioGenerateIntent: "deckva_studio_generate_intent",
} as const;

export type SessionStorageKey =
  (typeof SessionStorageKey)[keyof typeof SessionStorageKey];

export const CookieName = {
  locale: "NEXT_LOCALE",
} as const;

export type CookieName = (typeof CookieName)[keyof typeof CookieName];

export const HeaderName = {
  authUserId: "x-deckva-user-id",
  authUserRole: "x-deckva-user-role",
  pathname: "x-deckva-pathname",
} as const;

export type HeaderName = (typeof HeaderName)[keyof typeof HeaderName];

export const UrlParam = {
  canvas: "canvas",
  project: "project",
  work: "work",
  chat: "chat",
  auth: "auth",
  callbackUrl: "callbackUrl",
  verify: "verify",
  reset: "reset",
  error: "error",
  status: "status",
  provider: "provider",
  detail: "detail",
  code: "code",
  state: "state",
  thumb: "thumb",
  lang: "lang",
  folder: "folder",
  filter: "filter",
  q: "q",
  view: "view",
  sort: "sort",
  archived: "archived",
  tab: "tab",
  nav: "nav",
} as const;

export function studioAssetsPath(folderId?: string | null): string {
  if (!folderId) return "/studio/assets";
  const params = new URLSearchParams();
  params.set(UrlParam.folder, folderId);
  return `/studio/assets?${params.toString()}`;
}

export function studioConnectorPath(provider: string): string {
  return `/studio/connections/${encodeURIComponent(provider)}`;
}

export function studioEditorPath(canvasId: string, chatId?: string): string {
  const params = new URLSearchParams();
  params.set(UrlParam.canvas, canvasId);
  if (chatId) params.set(UrlParam.chat, chatId);
  return `/studio/editor?${params.toString()}`;
}

export function publicWorkPath(workKey: string): string {
  return `/studio/works?${UrlParam.work}=${encodeURIComponent(workKey)}`;
}

export function sharedWorkPath(id: string): string {
  return `/share/${encodeURIComponent(id)}`;
}

export function sharedPreviewPath(id: string, index: number): string {
  return `${sharedWorkPath(id)}/preview/${index}`;
}

export function authLandingPath(callbackUrl?: string): string {
  const params = new URLSearchParams();
  params.set(UrlParam.auth, "1");
  if (callbackUrl) params.set(UrlParam.callbackUrl, callbackUrl);
  return `/?${params.toString()}`;
}

export function connectionsPath(
  params: Record<string, string>,
): string {
  const search = new URLSearchParams(params);
  return `/studio/connections?${search.toString()}`;
}

export type UrlParam = (typeof UrlParam)[keyof typeof UrlParam];

export const ChatIdPrefix = {
  local: "local-",
  localUser: "local-user-",
  localAnswer: "local-answer-",
  localSkill: "local-skill-",
  localAssistantSkill: "local-assistant-skill-",
  finish: "finish-",
  user: "user-",
  chatFallback: "chat-",
} as const;

export type ChatIdPrefix = (typeof ChatIdPrefix)[keyof typeof ChatIdPrefix];

export function chatLocalUserId(
  now = Date.now(),
): `${typeof ChatIdPrefix.localUser}${number}` {
  return `${ChatIdPrefix.localUser}${now}`;
}

export function chatLocalAnswerId(
  now = Date.now(),
): `${typeof ChatIdPrefix.localAnswer}${number}` {
  return `${ChatIdPrefix.localAnswer}${now}`;
}

export function chatLocalSkillId(
  styleId: string,
): `${typeof ChatIdPrefix.localSkill}${string}` {
  return `${ChatIdPrefix.localSkill}${styleId}`;
}

export function chatLocalAssistantSkillId(
  now = Date.now(),
): `${typeof ChatIdPrefix.localAssistantSkill}${number}` {
  return `${ChatIdPrefix.localAssistantSkill}${now}`;
}

export function chatUserMessageId(
  messageId: string,
): `${typeof ChatIdPrefix.user}${string}` {
  return `${ChatIdPrefix.user}${messageId}`;
}

export function chatFallbackSessionId(
  now = Date.now(),
  entropy = Math.random().toString(36).slice(2, 9),
): string {
  return `${ChatIdPrefix.chatFallback}${now}-${entropy}`;
}

export function isLocalChatMessageId(id: string): boolean {
  return (
    id.startsWith(ChatIdPrefix.local) || id.startsWith(ChatIdPrefix.finish)
  );
}

export function isLocalUserChatMessageId(id: string): boolean {
  return id.startsWith(ChatIdPrefix.localUser);
}

export function isLocalAnswerChatMessageId(id: string): boolean {
  return id.startsWith(ChatIdPrefix.localAnswer);
}

export const CanvasIdPrefix = {
  genFrame: "gen_frame_",
  skeletonFrame: "skeleton_frame_",
  object: "obj_",
  group: "grp_",
  assetLocal: "local-",
} as const;

export type CanvasIdPrefix = (typeof CanvasIdPrefix)[keyof typeof CanvasIdPrefix];

export function genFrameId(index: number): string {
  return `${CanvasIdPrefix.genFrame}${index}`;
}

export function uniqueGenFrameId(): string {
  return `${CanvasIdPrefix.genFrame}${crypto.randomUUID()}`;
}

export function skeletonFrameId(index: number): string {
  return `${CanvasIdPrefix.skeletonFrame}${index}`;
}

export function canvasObjectId(): string {
  return `${CanvasIdPrefix.object}${crypto.randomUUID()}`;
}

export function canvasGroupId(): string {
  return `${CanvasIdPrefix.group}${crypto.randomUUID()}`;
}

export function assetLocalId(
  fileName: string,
  lastModified: number,
  entropy = Math.random().toString(36).slice(2, 8),
): string {
  return `${CanvasIdPrefix.assetLocal}${fileName}-${lastModified}-${entropy}`;
}

export const PersistKey = {
  ui: "deckva.persist.ui.v1",
  generation: "deckva.persist.generation.v1",
  studio: "deckva.persist.studio.v1",
} as const;

export type PersistKey = (typeof PersistKey)[keyof typeof PersistKey];

export const CacheTag = {
  canvases: "canvases",
  assets: "assets",
  folders: "folders",
  chats: "chats",
  publicFeed: "public-feed",
  brandKits: "brand-kits",
  connectors: "connectors",
  personalStyles: "personal-styles",
  profile: "profile",
} as const;

export type CacheTag = (typeof CacheTag)[keyof typeof CacheTag];

export function canvasCacheTag(id: string): `canvas:${string}` {
  return `canvas:${id}`;
}

export const QueryKeyRoot = {
  studio: "studio",
  canvases: "canvases",
  canvasPreview: "canvas-preview",
  assets: "assets",
  folders: "folders",
  chats: "chats",
  publicFeed: "public-feed",
  brandKits: "brand-kits",
  connectors: "connectors",
  styles: "styles",
  personalStyles: "personal-styles",
  profile: "profile",
  fonts: "fonts",
} as const;

export type QueryKeyRoot = (typeof QueryKeyRoot)[keyof typeof QueryKeyRoot];

export const queryKeys = {
  canvases: {
    all: [QueryKeyRoot.studio, QueryKeyRoot.canvases] as const,
    list: (scope: "active" | "trashed", take: number) =>
      [...queryKeys.canvases.all, scope, take] as const,
    detail: (id: string) => [...queryKeys.canvases.all, "detail", id] as const,
    preview: (id: string) =>
      [QueryKeyRoot.studio, QueryKeyRoot.canvasPreview, id] as const,
  },
  assets: {
    all: [QueryKeyRoot.studio, QueryKeyRoot.assets] as const,
    list: (filters?: { folderId?: string | null; take?: number }) =>
      [...queryKeys.assets.all, "list", filters ?? {}] as const,
    folders: () => [QueryKeyRoot.studio, QueryKeyRoot.folders] as const,
  },
  chats: {
    all: [QueryKeyRoot.studio, QueryKeyRoot.chats] as const,
    recent: (archived: boolean) =>
      [...queryKeys.chats.all, "recent", archived] as const,
    sessions: (canvasId: string) =>
      [...queryKeys.chats.all, "sessions", canvasId] as const,
    messages: (sessionId: string) =>
      [...queryKeys.chats.all, "messages", sessionId] as const,
  },
  publicFeed: {
    all: [QueryKeyRoot.publicFeed] as const,
    list: (input: { take: number; kind?: string; mine?: boolean }) =>
      [...queryKeys.publicFeed.all, "list", input] as const,
    infinite: (input: { take: number; kind?: string }) =>
      [...queryKeys.publicFeed.all, "infinite", input] as const,
    item: (kind: string, id: string) =>
      [...queryKeys.publicFeed.all, "item", kind, id] as const,
    slides: (canvasId: string) =>
      [...queryKeys.publicFeed.all, "slides", canvasId] as const,
  },
  brandKits: {
    all: [QueryKeyRoot.studio, QueryKeyRoot.brandKits] as const,
    list: () => [...queryKeys.brandKits.all, "list"] as const,
  },
  connectors: {
    all: [QueryKeyRoot.studio, QueryKeyRoot.connectors] as const,
    list: () => [...queryKeys.connectors.all, "list"] as const,
    analytics: (period: string) =>
      [...queryKeys.connectors.all, "analytics", period] as const,
    detail: (provider: string) =>
      [...queryKeys.connectors.all, "detail", provider] as const,
  },
  styles: {
    ai: () => [QueryKeyRoot.studio, QueryKeyRoot.styles] as const,
    personal: () =>
      [QueryKeyRoot.studio, QueryKeyRoot.personalStyles] as const,
  },
  mockups: {
    list: () => [QueryKeyRoot.studio, "mockups"] as const,
  },
  user: {
    profile: () => [QueryKeyRoot.profile] as const,
    notifications: () => [QueryKeyRoot.studio, "notifications"] as const,
    notifyPrefs: () => [QueryKeyRoot.studio, "notify-prefs"] as const,
    generationQuota: (userId: string) =>
      [QueryKeyRoot.studio, "generation-quota", userId] as const,
  },
  fonts: {
    google: () => [QueryKeyRoot.fonts, "google"] as const,
  },
} as const;

/** @deprecated Use queryKeys.canvases.all */
export const studioCanvasesQueryKey = queryKeys.canvases.all;

/** @deprecated Use queryKeys.canvases.preview */
export function canvasPreviewQueryKey(canvasId: string) {
  return queryKeys.canvases.preview(canvasId);
}

/**
 * @deprecated Event names live on the mitt bus in `@/store/events`.
 * Remove after public feed and canvas lists fully use TanStack Query invalidation.
 */
export const AppEventName = {
  publicFeed: "publicFeed",
  replacePhoto: "replacePhoto",
  canvasesChanged: "canvasesChanged",
} as const;

export type AppEventName = (typeof AppEventName)[keyof typeof AppEventName];
