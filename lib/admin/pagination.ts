export type ListQuery = {
  q: string;
  page: number;
  pageSize: number;
  sort: string;
  dir: "asc" | "desc";
  cursor: string | null;
};

export function parseListQuery(url: URL, defaults?: Partial<ListQuery>): ListQuery {
  const page = Math.max(1, Number(url.searchParams.get("page") ?? defaults?.page ?? 1) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, Number(url.searchParams.get("pageSize") ?? defaults?.pageSize ?? 25) || 25),
  );
  const dirRaw = url.searchParams.get("dir") ?? defaults?.dir ?? "desc";
  return {
    q: (url.searchParams.get("q") ?? "").trim(),
    page,
    pageSize,
    sort: url.searchParams.get("sort") ?? defaults?.sort ?? "createdAt",
    dir: dirRaw === "asc" ? "asc" : "desc",
    cursor: url.searchParams.get("cursor"),
  };
}

export function offsetOf(query: ListQuery): number {
  return (query.page - 1) * query.pageSize;
}

export function listMeta(total: number, query: ListQuery) {
  return {
    total,
    page: query.page,
    pageSize: query.pageSize,
    pageCount: Math.max(1, Math.ceil(total / query.pageSize)),
  };
}
