import type { PublishDraft } from "@/lib/studio/publish-selection";

export type PublishChatStep = "title" | "description" | "details" | "style";

export type PublishChatState = {
  draft: PublishDraft;
  step: PublishChatStep;
  title: string;
  description: string;
  details: string;
  style: string;
  started: boolean;
};

type Listener = () => void;

let chat: PublishChatState | null = null;
let busy = false;
const listeners = new Set<Listener>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribePendingPublish(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function peekPublishChat(): PublishChatState | null {
  return chat;
}

export function peekPublishBusy(): boolean {
  return busy;
}

export function setPublishBusy(next: boolean) {
  if (busy === next) return;
  busy = next;
  emit();
}

export function stashPendingPublish(draft: PublishDraft) {
  chat = {
    draft,
    step: "title",
    title: draft.defaultTitle,
    description: draft.existingDescription ?? "",
    details: draft.existingDetails ?? "",
    style: "",
    started: false,
  };
  emit();
}

export function markPublishChatStarted() {
  if (!chat) return;
  chat = { ...chat, started: true };
}

export function updatePublishChat(patch: Partial<PublishChatState>) {
  if (!chat) return;
  chat = { ...chat, ...patch };
  emit();
}

export function clearPendingPublish() {
  chat = null;
  emit();
}

export function isPublishSkip(value: string) {
  const next = value.trim().toLowerCase();
  return (
    next === "-" ||
    next === "нет" ||
    next === "не" ||
    next === "no" ||
    next === "skip" ||
    next === "пропустить" ||
    next === "прапусціць"
  );
}
