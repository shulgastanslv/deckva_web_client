import { clipAgentFiles, type AgentFile } from "@/lib/ai/files";
import { SessionStorageKey } from "@/lib/keys";
import {
  browserSessionStorage,
  readStorage,
  writeStorage,
} from "@/lib/storage/read";
import { pendingAgentFilesSchema } from "@/schemas/storage";

const KEY = SessionStorageKey.pendingAgentFiles;

function readRow() {
  return readStorage(browserSessionStorage(), KEY, pendingAgentFilesSchema, {
    canvasId: "",
    files: [],
  });
}

export function stashPendingAgentFiles(
  canvasId: string,
  files: readonly AgentFile[],
): void {
  const id = canvasId.trim();
  const next = clipAgentFiles(files);
  if (!id || next.length === 0) return;
  writeStorage(browserSessionStorage(), KEY, { canvasId: id, files: next });
}

export function peekPendingAgentFiles(canvasId: string): AgentFile[] {
  const id = canvasId.trim();
  if (!id) return [];
  const parsed = readRow();
  if (parsed.canvasId !== id) return [];
  return clipAgentFiles(parsed.files);
}

export function clearPendingAgentFiles(): void {
  try {
    browserSessionStorage()?.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
