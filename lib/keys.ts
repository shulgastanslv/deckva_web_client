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

export const QueryKeyRoot = {
  studio: "studio",
  canvases: "canvases",
  canvasPreview: "canvas-preview",
} as const;

export type QueryKeyRoot = (typeof QueryKeyRoot)[keyof typeof QueryKeyRoot];

export const studioCanvasesQueryKey = [
  QueryKeyRoot.studio,
  QueryKeyRoot.canvases,
] as const;

export function canvasPreviewQueryKey(canvasId: string) {
  return [QueryKeyRoot.studio, QueryKeyRoot.canvasPreview, canvasId] as const;
}

/** App-level events dispatched through the Redux store. */
export const AppEventName = {
  publicFeed: "publicFeed",
  replacePhoto: "replacePhoto",
  canvasesChanged: "canvasesChanged",
} as const;

export type AppEventName = (typeof AppEventName)[keyof typeof AppEventName];
