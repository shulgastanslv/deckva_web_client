import { AsyncLocalStorage } from "node:async_hooks";

const altchaPass = new AsyncLocalStorage<{ pass: string | undefined }>();

/** `null` when the auth route did not capture the request cookie. */
export function currentAltchaPass(): string | undefined | null {
  const store = altchaPass.getStore();
  if (!store) return null;
  return store.pass;
}

export function runWithAltchaPass<T>(pass: string | undefined, fn: () => T): T {
  return altchaPass.run({ pass }, fn);
}
