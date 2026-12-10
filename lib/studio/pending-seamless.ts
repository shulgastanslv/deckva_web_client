const STORAGE_KEY = "swibp:studio-seamless";

export type PendingSeamless = {
  projectId: string;
  aspectRatio: string;
  slices: string[];
};

export function stashPendingSeamless(payload: PendingSeamless): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota
  }
}

export function takePendingSeamless(projectId: string): PendingSeamless | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingSeamless;
    if (!parsed || parsed.projectId !== projectId) return null;
    if (!Array.isArray(parsed.slices) || parsed.slices.length < 2) return null;
    sessionStorage.removeItem(STORAGE_KEY);
    return parsed;
  } catch {
    return null;
  }
}
