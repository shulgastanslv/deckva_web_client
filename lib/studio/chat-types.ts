/** Shared chat / generation enums (const objects — no magic strings). */

export const ChatMessageRole = {
  User: "user",
  Assistant: "assistant",
  Generation: "generation",
  System: "system",
} as const;

export type ChatMessageRole =
  (typeof ChatMessageRole)[keyof typeof ChatMessageRole];

export const ChatMessageKind = {
  ClarifyingAnswer: "clarifying_answer",
  Finish: "finish",
  Media: "media",
  MediaPrompt: "media_prompt",
} as const;
export type ChatMessageKind =
  (typeof ChatMessageKind)[keyof typeof ChatMessageKind];

export const MediaKind = {
  Image: "image",
  Video: "video",
} as const;
export type MediaKind = (typeof MediaKind)[keyof typeof MediaKind];

export const RunKind = {
  Carousel: "carousel",
  Image: "image",
  Video: "video",
  Presentation: "presentation",
  Ad: "ad",
  Reel: "reel",
  Text: "text",
} as const;
export type RunKind = (typeof RunKind)[keyof typeof RunKind];

export const ChatCommandKind = {
  Carousel: "carousel",
  Image: "image",
  Video: "video",
  Presentation: "presentation",
  Ad: "ad",
  Reel: "reel",
  Text: "text",
  Style: "style",
  Personal: "personal",
  SkillCreator: "skill-creator",
} as const;
export type ChatCommandKind =
  (typeof ChatCommandKind)[keyof typeof ChatCommandKind];

export const PersonalStyleKind = {
  Carousel: "CAROUSEL",
  Image: "IMAGE",
  Video: "VIDEO",
} as const;
export type PersonalStyleKind =
  (typeof PersonalStyleKind)[keyof typeof PersonalStyleKind];

export const PanelVariant = {
  Sidebar: "sidebar",
  Fullscreen: "fullscreen",
} as const;
export type PanelVariant = (typeof PanelVariant)[keyof typeof PanelVariant];

export const ChatCommandsTab = {
  Explore: "explore",
  Favorites: "favorites",
  Personal: "personal",
} as const;
export type ChatCommandsTab =
  (typeof ChatCommandsTab)[keyof typeof ChatCommandsTab];

/** OpenRouter / deckva_ai video job statuses treated as finished. */
export const VIDEO_DONE_STATUSES = new Set([
  "completed",
  "complete",
  "succeeded",
  "success",
]);

const CHAT_ROLES = new Set<string>(Object.values(ChatMessageRole));
const MESSAGE_KINDS = new Set<string>(Object.values(ChatMessageKind));
const MEDIA_KINDS = new Set<string>(Object.values(MediaKind));

export function isChatMessageRole(value: unknown): value is ChatMessageRole {
  return typeof value === "string" && CHAT_ROLES.has(value);
}

export function isChatMessageKind(value: unknown): value is ChatMessageKind {
  return typeof value === "string" && MESSAGE_KINDS.has(value);
}

export function isMediaKind(value: unknown): value is MediaKind {
  return typeof value === "string" && MEDIA_KINDS.has(value);
}

export function isVideoDoneStatus(status: string | null | undefined): boolean {
  if (!status) return false;
  return VIDEO_DONE_STATUSES.has(status.toLowerCase());
}
