"use client";

import * as React from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { StaffRole } from "@/lib/admin/roles";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 rounded-md bg-muted/20 px-4 py-12 text-center">
      <p className="text-[14px] text-foreground">{title}</p>
      {description ? (
        <p className="max-w-md text-[13px] text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-md bg-muted/20 px-4 py-8">
      <p className="text-[13px] text-destructive">{message}</p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          Retry
        </Button>
      ) : null}
    </div>
  );
}

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-10 w-full" />
      ))}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-md bg-muted/30 px-4 py-3">
      <p className="text-[12px] text-muted-foreground">{label}</p>
      <p className="mt-1 text-[22px] tracking-tight text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-[12px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function RoleBadge({ role }: { role: string }) {
  return (
    <span className="inline-flex rounded-md bg-muted/50 px-2 py-0.5 text-[12px] text-foreground">
      {role.toLowerCase()}
    </span>
  );
}

export function PermissionGate({
  allow,
  children,
}: {
  allow: boolean;
  children: React.ReactNode;
}) {
  if (!allow) return null;
  return <>{children}</>;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  confirmPhrase,
  checkboxLabel,
  danger,
  pending,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  confirmPhrase?: string;
  checkboxLabel?: string;
  danger?: boolean;
  pending?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (value: { phrase: string; checked: boolean }) => void;
}) {
  const [phrase, setPhrase] = React.useState("");
  const [checked, setChecked] = React.useState(false);
  React.useEffect(() => {
    if (open) {
      setPhrase("");
      setChecked(false);
    }
  }, [open]);
  const blocked =
    (confirmPhrase ? phrase !== confirmPhrase : false) ||
    (checkboxLabel ? !checked : false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {description ? (
          <p className="text-[13px] text-muted-foreground">{description}</p>
        ) : null}
        {confirmPhrase ? (
          <Input
            value={phrase}
            onChange={(event) => setPhrase(event.target.value)}
            placeholder={confirmPhrase}
            aria-label="Confirmation phrase"
          />
        ) : null}
        {checkboxLabel ? (
          <label className="flex items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={checked}
              onChange={(event) => setChecked(event.target.checked)}
            />
            {checkboxLabel}
          </label>
        ) : null}
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant={danger ? "destructive" : "default"}
            disabled={blocked || pending}
            onClick={() => onConfirm({ phrase, checked })}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function Drawer({
  open,
  title,
  onOpenChange,
  children,
}: {
  open: boolean;
  title: string;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <div className="px-4 pb-6">{children}</div>
      </SheetContent>
    </Sheet>
  );
}

export function JsonDiff({ before, after }: { before: unknown; after: unknown }) {
  return (
    <div className="grid gap-2 md:grid-cols-2">
      <pre className="overflow-auto rounded-md bg-muted/30 p-3 text-[12px]">
        {JSON.stringify(before ?? null, null, 2)}
      </pre>
      <pre className="overflow-auto rounded-md bg-muted/30 p-3 text-[12px]">
        {JSON.stringify(after ?? null, null, 2)}
      </pre>
    </div>
  );
}

export function ExportButton({
  onClick,
  disabled,
}: {
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <Button variant="secondary" onClick={onClick} disabled={disabled} aria-label="Export CSV">
      Export CSV
    </Button>
  );
}

export function FiltersBar({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

export function SavedViews({
  views,
  onApply,
  onSave,
}: {
  views: { id: string; name: string }[];
  onApply: (id: string) => void;
  onSave: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {views.map((view) => (
        <Button key={view.id} variant="secondary" onClick={() => onApply(view.id)}>
          {view.name}
        </Button>
      ))}
      <Button variant="ghost" onClick={onSave}>
        Save view
      </Button>
    </div>
  );
}

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
};

export function DataTable<T extends { id: string }>({
  columns,
  rows,
  selected,
  onSelected,
  onRowClick,
}: {
  columns: Column<T>[];
  rows: T[];
  selected?: string[];
  onSelected?: (ids: string[]) => void;
  onRowClick?: (row: T) => void;
}) {
  const allChecked = rows.length > 0 && selected?.length === rows.length;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left text-[13px]">
        <thead>
          <tr className="text-muted-foreground">
            {onSelected ? (
              <th className="w-10 px-2 py-2">
                <input
                  type="checkbox"
                  aria-label="Select all"
                  checked={Boolean(allChecked)}
                  onChange={(event) =>
                    onSelected(event.target.checked ? rows.map((row) => row.id) : [])
                  }
                />
              </th>
            ) : null}
            {columns.map((column) => (
              <th key={column.key} className="px-2 py-2 font-normal">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className={cn(
                "cursor-pointer hover:bg-muted/30",
                selected?.includes(row.id) ? "bg-muted/40" : "",
              )}
              onClick={() => onRowClick?.(row)}
            >
              {onSelected ? (
                <td className="px-2 py-2" onClick={(event) => event.stopPropagation()}>
                  <input
                    type="checkbox"
                    aria-label={`Select ${row.id}`}
                    checked={selected?.includes(row.id) ?? false}
                    onChange={(event) => {
                      const next = new Set(selected ?? []);
                      if (event.target.checked) next.add(row.id);
                      else next.delete(row.id);
                      onSelected([...next]);
                    }}
                  />
                </td>
              ) : null}
              {columns.map((column) => (
                <td key={column.key} className="px-2 py-2 align-middle">
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function notifyError(err: unknown) {
  toast.error(err instanceof Error ? err.message : "Request failed");
}

export function roleCan(permissions: string[] | undefined, permission: string) {
  return Boolean(permissions?.includes(permission));
}

export type AdminMe = {
  actor: {
    id: string;
    email: string;
    name: string | null;
    role: StaffRole;
    permissions: string[];
  };
};
