import type { z } from "zod";

/** Safe JSON parse of storage values; invalid payloads fall back. */
export function readStorage<T>(
  storage: Storage | undefined,
  key: string,
  schema: z.ZodType<T>,
  fallback: T,
): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (raw == null || raw === "") return fallback;
    const parsedJson: unknown = JSON.parse(raw);
    const parsed = schema.safeParse(parsedJson);
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(storage: Storage | undefined, key: string, value: unknown): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / private mode */
  }
}

export function readStorageFlag(
  storage: Storage | undefined,
  key: string,
  fallback = false,
): boolean {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (raw == null) return fallback;
    return raw === "1" || raw === "true";
  } catch {
    return fallback;
  }
}

export function writeStorageFlag(
  storage: Storage | undefined,
  key: string,
  value: boolean,
): void {
  if (!storage) return;
  try {
    storage.setItem(key, value ? "1" : "0");
  } catch {
    /* quota / private mode */
  }
}

export function browserLocalStorage(): Storage | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export function browserSessionStorage(): Storage | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}
