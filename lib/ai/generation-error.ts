/**
 * Turn raw CORA / Server Action failures into a toast people can act on.
 * Production digests (React #441) never leak a useful message — map those to a
 * catalog fallback and keep the real detail when we have one.
 */

export type GenerationErrorToast = {
  title: string;
  description?: string;
};

type Catalog = {
  generateCarousel: string;
  emptyCarousel: string;
  saveCarousel: string;
  signIn?: string;
  aiUnreachable?: string;
  aiTimedOut?: string;
  aiTryAnotherModel?: string;
  dailyLimit?: string;
};

const OPAQUE =
  /Minified React error #441|Server Components render|An unexpected response was received from the server/i;

const CORA_PREFIX = /^CORA failed\s*(?:\([^)]*\))?\s*:\s*/i;

function cleanDetail(raw: string): string {
  return raw.replace(CORA_PREFIX, "").trim();
}

function readMessage(error: unknown): string {
  if (typeof error === "string") return error.trim();
  if (error instanceof Error) return error.message.trim();
  if (error && typeof error === "object" && "error" in error) {
    const nested = (error as { error?: unknown }).error;
    if (typeof nested === "string") return nested.trim();
  }
  return "";
}

/** Prefer a short actionable title; put technical detail in description. */
export function resolveGenerationError(
  error: unknown,
  catalog: Catalog,
): GenerationErrorToast {
  const raw = readMessage(error);
  const detail = cleanDetail(raw);

  if (!detail || OPAQUE.test(detail)) {
    return { title: catalog.generateCarousel };
  }

  if (/sign in/i.test(detail) && catalog.signIn) {
    return { title: catalog.signIn };
  }

  if (
    /couldn't reach the deckva ai server|econnrefused|enotfound|network error/i.test(
      detail,
    )
  ) {
    return {
      title: catalog.aiUnreachable ?? catalog.generateCarousel,
      description: detail,
    };
  }

  if (/timed out|timeout/i.test(detail)) {
    return {
      title: catalog.aiTimedOut ?? catalog.generateCarousel,
      description: detail,
    };
  }

  if (/daily generation limit|limit reached|402/i.test(detail)) {
    return {
      title: catalog.dailyLimit ?? detail,
    };
  }

  if (
    /empty response|no slides|empty carousel|не вернул|не JSON|обязательное поле|no longer available|no provider serves this model|openrouter 404|model.*not.*available/i.test(
      detail,
    )
  ) {
    return {
      title: catalog.aiTryAnotherModel ?? catalog.emptyCarousel,
      description: detail.slice(0, 280),
    };
  }

  if (/save/i.test(detail) && /carousel|project/i.test(detail)) {
    return {
      title: catalog.saveCarousel,
      description: detail !== catalog.saveCarousel ? detail : undefined,
    };
  }

  // Upstream already sent a clear sentence — use it as the title.
  if (detail.length <= 140 && !/^Error:/i.test(detail)) {
    return { title: detail };
  }

  return {
    title: catalog.generateCarousel,
    description: detail.slice(0, 280),
  };
}
