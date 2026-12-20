export async function adminFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`/api/admin/${path.replace(/^\//, "")}`, {
    ...init,
    headers: {
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("text/csv")) {
    if (!response.ok) throw new Error("Export failed");
    return (await response.text()) as T;
  }
  const data = (await response.json()) as {
    success?: boolean;
    error?: { message?: string };
  } & T;
  if (!response.ok || data.success === false) {
    throw new Error(data.error?.message || "Request failed");
  }
  return data;
}

export function downloadText(filename: string, text: string, type = "text/csv") {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
