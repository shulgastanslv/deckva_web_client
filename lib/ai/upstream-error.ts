export type UpstreamErrorFrame = {
  file: string;
  line: number;
  function: string;
  code?: string | null;
};

export type UpstreamErrorDetail = {
  message: string;
  code?: string;
  phase?: string;
  coraRunId?: string;
  stack?: string;
  frames?: UpstreamErrorFrame[];
};

export class AiUpstreamError extends Error {
  readonly status: number;
  readonly detail: UpstreamErrorDetail;

  constructor(detail: UpstreamErrorDetail, status: number) {
    super(detail.message);
    this.name = "AiUpstreamError";
    this.status = status;
    this.detail = detail;
  }
}

function readFrame(raw: unknown): UpstreamErrorFrame | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const file = typeof row.file === "string" ? row.file.trim() : "";
  const line = typeof row.line === "number" ? row.line : Number(row.line);
  const fn = typeof row.function === "string" ? row.function.trim() : "";
  if (!file || !Number.isFinite(line) || !fn) return null;
  return {
    file,
    line,
    function: fn,
    code: typeof row.code === "string" ? row.code : null,
  };
}

export function parseUpstreamErrorDetail(payload: unknown): UpstreamErrorDetail | null {
  let data = payload;
  if (typeof data === "string") {
    const trimmed = data.trim();
    if (!trimmed) return null;
    try {
      data = JSON.parse(trimmed);
    } catch {
      return { message: trimmed };
    }
  }
  if (!data || typeof data !== "object") return null;

  const row = data as {
    detail?: unknown;
    error?: unknown;
    message?: unknown;
  };

  if (row.detail && typeof row.detail === "object" && !Array.isArray(row.detail)) {
    const detail = row.detail as Record<string, unknown>;
    const message =
      (typeof detail.message === "string" && detail.message.trim()) ||
      (typeof detail.error === "string" && detail.error.trim()) ||
      "";
    if (!message) return null;
    const frames = Array.isArray(detail.frames)
      ? detail.frames.map(readFrame).filter((f): f is UpstreamErrorFrame => Boolean(f))
      : undefined;
    return {
      message,
      code: typeof detail.code === "string" ? detail.code : undefined,
      phase: typeof detail.phase === "string" ? detail.phase : undefined,
      coraRunId:
        typeof detail.coraRunId === "string"
          ? detail.coraRunId
          : typeof detail.cora_run_id === "string"
            ? detail.cora_run_id
            : undefined,
      stack: typeof detail.stack === "string" ? detail.stack : undefined,
      frames: frames && frames.length > 0 ? frames : undefined,
    };
  }

  if (typeof row.detail === "string" && row.detail.trim()) {
    return { message: row.detail.trim() };
  }

  if (Array.isArray(row.detail) && row.detail.length > 0) {
    const parts = row.detail
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const entry = item as { loc?: unknown; msg?: unknown };
        const msg = typeof entry.msg === "string" ? entry.msg.trim() : "";
        if (!msg) return null;
        const loc = Array.isArray(entry.loc)
          ? entry.loc.filter((p) => typeof p === "string").join(".")
          : "";
        return loc ? `${loc}: ${msg}` : msg;
      })
      .filter((part): part is string => Boolean(part));
    if (parts.length > 0) return { message: parts.join("; "), code: "validation_error" };
  }

  if (typeof row.error === "string" && row.error.trim()) {
    return { message: row.error.trim() };
  }
  if (typeof row.message === "string" && row.message.trim()) {
    return { message: row.message.trim() };
  }
  return null;
}

export function toSerializableDebug(
  detail: UpstreamErrorDetail | undefined,
): UpstreamErrorDetail | undefined {
  if (!detail) return undefined;
  if (!detail.stack && (!detail.frames || detail.frames.length === 0)) {
    return {
      message: detail.message,
      code: detail.code,
      phase: detail.phase,
      coraRunId: detail.coraRunId,
    };
  }
  return {
    message: detail.message,
    code: detail.code,
    phase: detail.phase,
    coraRunId: detail.coraRunId,
    stack: detail.stack,
    frames: detail.frames,
  };
}
