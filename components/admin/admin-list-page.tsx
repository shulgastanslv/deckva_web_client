"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import {
  ConfirmDialog,
  DataTable,
  Drawer,
  EmptyState,
  ErrorState,
  ExportButton,
  FiltersBar,
  SavedViews,
  TableSkeleton,
  notifyError,
  type Column,
} from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adminFetch, downloadText } from "@/lib/admin/client";

type ListResponse<T> = {
  items: T[];
  meta: { total: number; page: number; pageSize: number; pageCount: number };
};

type ListCell =
  | string
  | number
  | boolean
  | null
  | undefined
  | ListCell[]
  | { [key: string]: ListCell };

type ListRow = {
  id: string;
  [key: string]: ListCell;
};

export function AdminListPage({
  resource,
  title,
  columns,
  filters,
  bulkActions,
  renderDetail,
  exportable,
}: {
  resource: string;
  title: string;
  columns: Column<ListRow>[];
  filters?: { key: string; label: string; options: { value: string; label: string }[] }[];
  bulkActions?: {
    id: string;
    label: string;
    danger?: boolean;
    confirmPhrase?: string;
    checkboxLabel?: string;
    run: (ids: string[], confirm: string) => Promise<void>;
  }[];
  renderDetail?: (id: string, close: () => void, reload: () => void) => React.ReactNode;
  exportable?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [data, setData] = React.useState<ListResponse<ListRow> | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [detailId, setDetailId] = React.useState<string | null>(params.get("id"));
  const [views, setViews] = React.useState<{ id: string; name: string; query: Record<string, unknown> }[]>([]);
  const [pendingBulk, setPendingBulk] = React.useState<(typeof bulkActions extends (infer A)[] | undefined ? A : never) | null>(null);

  const queryString = params.toString();

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await adminFetch<ListResponse<ListRow>>(`${resource}?${queryString}`);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [resource, queryString]);

  React.useEffect(() => {
    void load();
  }, [load]);

  React.useEffect(() => {
    void adminFetch<{ items: typeof views }>(`views?resource=${encodeURIComponent(resource)}`)
      .then((result) => setViews(result.items))
      .catch(() => setViews([]));
  }, [resource]);

  React.useEffect(() => {
    setDetailId(params.get("id"));
  }, [params]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (!value) next.delete(key);
    else next.set(key, value);
    if (key !== "page") next.set("page", "1");
    router.replace(`${pathname}?${next.toString()}`);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-[20px] tracking-tight">{title}</h1>
        {exportable ? (
          <ExportButton
            onClick={() => {
              const rows = (data?.items ?? []) as Record<string, unknown>[];
              if (rows.length === 0) return;
              const headers = Object.keys(rows[0]!);
              const csv = [
                headers.join(","),
                ...rows.map((row) => headers.map((key) => JSON.stringify(row[key] ?? "")).join(",")),
              ].join("\n");
              downloadText(`${resource}.csv`, csv);
            }}
          />
        ) : null}
      </div>
      <FiltersBar>
        <Input
          className="max-w-xs"
          placeholder="Search"
          defaultValue={params.get("q") ?? ""}
          aria-label="Search"
          onKeyDown={(event) => {
            if (event.key === "Enter") setParam("q", event.currentTarget.value);
          }}
        />
        {(filters ?? []).map((filter) => (
          <Select
            key={filter.key}
            value={params.get(filter.key) ?? "all"}
            onValueChange={(value) => setParam(filter.key, value === "all" ? "" : value)}
          >
            <SelectTrigger className="w-40" aria-label={filter.label}>
              <SelectValue placeholder={filter.label} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All {filter.label.toLowerCase()}</SelectItem>
              {filter.options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}
        <Select
          value={`${params.get("sort") ?? "createdAt"}:${params.get("dir") ?? "desc"}`}
          onValueChange={(value) => {
            const [sort, dir] = value.split(":");
            const next = new URLSearchParams(params.toString());
            next.set("sort", sort ?? "createdAt");
            next.set("dir", dir ?? "desc");
            router.replace(`${pathname}?${next.toString()}`);
          }}
        >
          <SelectTrigger className="w-44" aria-label="Sort">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="createdAt:desc">Newest</SelectItem>
            <SelectItem value="createdAt:asc">Oldest</SelectItem>
            <SelectItem value="updatedAt:desc">Recently updated</SelectItem>
          </SelectContent>
        </Select>
      </FiltersBar>
      <SavedViews
        views={views}
        onApply={(id) => {
          const view = views.find((item) => item.id === id);
          if (!view) return;
          const next = new URLSearchParams();
          for (const [key, value] of Object.entries(view.query)) {
            if (typeof value === "string" && value) next.set(key, value);
          }
          router.replace(`${pathname}?${next.toString()}`);
        }}
        onSave={() => {
          const name = window.prompt("View name");
          if (!name) return;
          const query = Object.fromEntries(params.entries());
          void adminFetch("views", {
            method: "POST",
            body: JSON.stringify({ resource, name, query }),
          })
            .then(() => {
              toast.success("View saved");
              return adminFetch<{ items: typeof views }>(`views?resource=${resource}`);
            })
            .then((result) => setViews(result.items))
            .catch(notifyError);
        }}
      />
      {selected.length > 0 && bulkActions ? (
        <div className="flex flex-wrap gap-2">
          {bulkActions.map((action) => (
            <Button
              key={action.id}
              variant={action.danger ? "destructive" : "secondary"}
              onClick={() => setPendingBulk(action)}
            >
              {action.label} ({selected.length})
            </Button>
          ))}
        </div>
      ) : null}
      {loading ? <TableSkeleton /> : null}
      {error ? <ErrorState message={error} onRetry={() => void load()} /> : null}
      {!loading && !error && (data?.items.length ?? 0) === 0 ? (
        <EmptyState title="Nothing here" description="Try another filter or search." />
      ) : null}
      {!loading && !error && data && data.items.length > 0 ? (
        <DataTable
          columns={columns}
          rows={data.items}
          selected={bulkActions ? selected : undefined}
          onSelected={bulkActions ? setSelected : undefined}
          onRowClick={(row) => {
            setDetailId(row.id);
            const next = new URLSearchParams(params.toString());
            next.set("id", row.id);
            router.replace(`${pathname}?${next.toString()}`);
          }}
        />
      ) : null}
      {data ? (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            disabled={data.meta.page <= 1}
            onClick={() => setParam("page", String(data.meta.page - 1))}
          >
            Previous
          </Button>
          <span className="text-[13px] text-muted-foreground">
            {data.meta.page} / {data.meta.pageCount} · {data.meta.total}
          </span>
          <Button
            variant="secondary"
            disabled={data.meta.page >= data.meta.pageCount}
            onClick={() => setParam("page", String(data.meta.page + 1))}
          >
            Next
          </Button>
        </div>
      ) : null}
      <Drawer
        open={Boolean(detailId)}
        title={title}
        onOpenChange={(open) => {
          if (!open) {
            setDetailId(null);
            const next = new URLSearchParams(params.toString());
            next.delete("id");
            router.replace(`${pathname}?${next.toString()}`);
          }
        }}
      >
        {detailId && renderDetail
          ? renderDetail(detailId, () => setDetailId(null), () => void load())
          : null}
      </Drawer>
      <ConfirmDialog
        open={Boolean(pendingBulk)}
        title={pendingBulk?.label ?? "Confirm"}
        danger={pendingBulk?.danger}
        confirmPhrase={pendingBulk?.confirmPhrase}
        checkboxLabel={pendingBulk?.checkboxLabel}
        onOpenChange={(open) => {
          if (!open) setPendingBulk(null);
        }}
        onConfirm={({ phrase }) => {
          if (!pendingBulk) return;
          void pendingBulk
            .run(selected, phrase)
            .then(() => {
              toast.success("Done");
              setSelected([]);
              setPendingBulk(null);
              void load();
            })
            .catch(notifyError);
        }}
      />
    </div>
  );
}
