import { LocalStorageKey, publicWorkPath } from "@/lib/keys";
import {
  browserLocalStorage,
  readStorage,
  writeStorage,
} from "@/lib/storage/read";
import { stringIdListSchema } from "@/schemas/storage";

const KEY = LocalStorageKey.publicWorkFavorites;

function readIds(): Set<string> {
  const ids = readStorage(
    browserLocalStorage(),
    KEY,
    stringIdListSchema,
    [],
  );
  return new Set(ids);
}

function writeIds(ids: Set<string>) {
  writeStorage(browserLocalStorage(), KEY, [...ids]);
}

export function isPublicWorkFavorite(key: string): boolean {
  return readIds().has(key);
}

export function togglePublicWorkFavorite(key: string): boolean {
  const next = readIds();
  const on = !next.has(key);
  if (on) next.add(key);
  else next.delete(key);
  writeIds(next);
  return on;
}

export function publicWorkSharePath(kind: string, id: string) {
  return publicWorkPath(`${kind}:${id}`);
}
