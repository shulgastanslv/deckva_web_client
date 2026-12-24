export const GENERATION_TIMEOUT_MS = 5 * 60_000;

export class GenerationTimeoutError extends Error {}

/** The initial Server Action and all video polls share one deadline. */
export function createGenerationWait(message: string) {
  const deadline = Date.now() + GENERATION_TIMEOUT_MS;

  return async function wait<T>(operation: Promise<T>): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(new GenerationTimeoutError(message)),
        Math.max(0, deadline - Date.now()),
      );
    });
    try {
      const value = await Promise.race([operation, timeout]);
      // A background tab can resume with both the response and timer ready.
      if (Date.now() >= deadline) throw new GenerationTimeoutError(message);
      return value;
    } finally {
      clearTimeout(timer);
    }
  };
}
