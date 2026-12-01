"use client";

import { useSyncExternalStore } from "react";
import type { UpstreamErrorDetail } from "@/lib/ai/upstream-error";

export type GenerationErrorOverlayState = {
  title: string;
  description?: string;
  detail?: UpstreamErrorDetail;
} | null;

let state: GenerationErrorOverlayState = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function openGenerationErrorOverlay(
  next: NonNullable<GenerationErrorOverlayState>,
) {
  state = next;
  emit();
}

export function closeGenerationErrorOverlay() {
  if (!state) return;
  state = null;
  emit();
}

export function getGenerationErrorOverlay() {
  return state;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useGenerationErrorOverlay() {
  return useSyncExternalStore(subscribe, getGenerationErrorOverlay, () => null);
}
