export type AdminErrorBody = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export class AdminHttpError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function adminError(
  status: number,
  code: string,
  message: string,
  details?: unknown,
): AdminErrorBody {
  return { success: false, error: { code, message, details } };
}

export function jsonError(err: unknown): Response {
  if (err instanceof AdminHttpError) {
    return Response.json(adminError(err.status, err.code, err.message, err.details), {
      status: err.status,
    });
  }
  if (
    typeof err === "object" &&
    err !== null &&
    "name" in err &&
    (err as { name?: string }).name === "ZodError"
  ) {
    return Response.json(adminError(400, "VALIDATION", "Invalid request", err), {
      status: 400,
    });
  }
  console.error("admin api error:", err);
  return Response.json(
    adminError(500, "INTERNAL", "Unexpected server error"),
    { status: 500 },
  );
}
