/**
 * In-memory seamless slice stash (JPEG data URLs are too large for sessionStorage).
 */

export type PendingSeamless = {
  projectId: string;
  aspectRatio: string;
  slices: string[];
  /** Native tile size from the photo crop (preserves quality). */
  width?: number;
  height?: number;
};

const pending = new Map<string, PendingSeamless>();

export function stashPendingSeamless(payload: PendingSeamless): void {
  const slices = payload.slices.filter(Boolean);
  if (slices.length < 2) {
    pending.delete(payload.projectId);
    return;
  }
  pending.set(payload.projectId, {
    projectId: payload.projectId,
    aspectRatio: payload.aspectRatio,
    slices,
    width: payload.width,
    height: payload.height,
  });
}

export function takePendingSeamless(projectId: string): PendingSeamless | null {
  const value = pending.get(projectId) ?? null;
  if (!value) return null;
  pending.delete(projectId);
  if (!Array.isArray(value.slices) || value.slices.length < 2) return null;
  return value;
}

export function peekPendingSeamless(projectId: string): PendingSeamless | null {
  return pending.get(projectId) ?? null;
}
