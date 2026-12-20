"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";

import { AdminListPage } from "@/components/admin/admin-list-page";
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  JsonDiff,
  PermissionGate,
  RoleBadge,
  TableSkeleton,
  notifyError,
} from "@/components/admin/admin-ui";
import dynamic from "next/dynamic";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { adminFetch, downloadText } from "@/lib/admin/client";

function DetailBlock({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-3 pt-2 text-[13px]">{children}</div>;
}

function cell(value: unknown) {
  if (value == null || value === "") return "—";
  if (typeof value === "object") return "—";
  return String(value);
}

function nested(value: unknown, key: string) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return "—";
  return cell((value as Record<string, unknown>)[key]);
}

const ConnectorChart = dynamic(
  () => import("@/components/admin/chart-card").then((mod) => mod.ChartCard),
  { ssr: false, loading: () => <TableSkeleton rows={3} /> },
);

export function UsersModule({ permissions }: { permissions: string[] }) {
  return (
    <AdminListPage
      resource="users"
      title="Users"
      exportable
      filters={[
        {
          key: "status",
          label: "Status",
          options: [
            { value: "active", label: "Active" },
            { value: "blocked", label: "Blocked" },
          ],
        },
        {
          key: "role",
          label: "Role",
          options: ["USER", "ADMIN", "MODERATOR", "SUPPORT", "ANALYST"].map((role) => ({
            value: role,
            label: role,
          })),
        },
      ]}
      bulkActions={
        permissions.includes("users.write")
          ? [
              {
                id: "block",
                label: "Block",
                danger: true,
                confirmPhrase: "BLOCK",
                run: async (ids, confirm) => {
                  await adminFetch("users/bulk", {
                    method: "POST",
                    body: JSON.stringify({ action: "block", ids, confirm }),
                  });
                },
              },
              {
                id: "unblock",
                label: "Unblock",
                checkboxLabel: "Unblock selected users",
                run: async (ids) => {
                  await adminFetch("users/bulk", {
                    method: "POST",
                    body: JSON.stringify({ action: "unblock", ids }),
                  });
                },
              },
            ]
          : undefined
      }
      columns={[
        { key: "name", header: "Name", render: (row) => cell(row.name) },
        { key: "email", header: "Email", render: (row) => cell(row.email) },
        { key: "source", header: "Source", render: (row) => cell(row.acquisitionSource) },
        { key: "rating", header: "Rating", render: (row) => cell(row.productRating) },
        { key: "role", header: "Role", render: (row) => <RoleBadge role={String(row.role ?? "")} /> },
        {
          key: "status",
          header: "Status",
          render: (row) => (row.bannedAt ? "blocked" : "active"),
        },
        {
          key: "limit",
          header: "Gen. limit",
          render: (row) =>
            row.generationLimit == null ? "default" : String(row.generationLimit),
        },
      ]}
      renderDetail={(id, _close, reload) => (
        <UserDetail id={id} permissions={permissions} onChanged={reload} />
      )}
    />
  );
}

function GenerationLimitEditor({
  userId,
  canWrite,
  generationLimit,
  quota,
  onSaved,
}: {
  userId: string;
  canWrite: boolean;
  generationLimit: number | null;
  quota?: {
    used: number;
    limit: number | null;
    remaining: number | null;
    unlimited: boolean;
    source: string;
  };
  onSaved: () => void;
}) {
  const [value, setValue] = React.useState(
    generationLimit == null ? "" : String(generationLimit),
  );
  React.useEffect(() => {
    setValue(generationLimit == null ? "" : String(generationLimit));
  }, [generationLimit]);

  const save = (next: number | null) =>
    adminFetch(`users/${userId}/limit`, {
      method: "POST",
      body: JSON.stringify({ generationLimit: next, reason: "generation limit" }),
    })
      .then(() => {
        toast.success("Generation limit saved");
        onSaved();
      })
      .catch(notifyError);

  return (
    <div className="flex flex-col gap-2 rounded-md bg-muted/20 p-3">
      <p className="text-muted-foreground">Daily generation limit</p>
      <p>
        Today: {quota?.used ?? 0}
        {quota?.unlimited
          ? " · unlimited"
          : ` / ${quota?.limit ?? "—"} · ${quota?.remaining ?? 0} left`}
        {quota?.source === "user" ? " · custom" : quota?.source === "global" ? " · default" : ""}
      </p>
      {canWrite ? (
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="number"
            min={0}
            max={10000}
            className="w-28"
            value={value}
            placeholder="Default"
            aria-label="User generation limit"
            onChange={(event) => setValue(event.target.value)}
          />
          <Button
            variant="secondary"
            onClick={() => {
              if (!value.trim()) {
                void save(null);
                return;
              }
              const next = Number(value);
              if (!Number.isInteger(next) || next < 0 || next > 10000) {
                toast.error("Enter a limit from 0 to 10000");
                return;
              }
              void save(next);
            }}
          >
            Save limit
          </Button>
          <Button variant="ghost" onClick={() => void save(null)}>
            Use default
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function UserDetail({
  id,
  permissions,
  onChanged,
}: {
  id: string;
  permissions: string[];
  onChanged: () => void;
}) {
  const [item, setItem] = React.useState<Record<string, unknown> | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [confirm, setConfirm] = React.useState<string | null>(null);

  const load = React.useCallback(() => {
    void adminFetch<{ item: Record<string, unknown> }>(`users/${id}`)
      .then((data) => setItem(data.item))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed"));
  }, [id]);

  React.useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!item) return <TableSkeleton rows={5} />;

  const run = (action: string, body?: object) =>
    adminFetch(`users/${id}/${action}`, {
      method: "POST",
      body: JSON.stringify(body ?? { reason: "admin action" }),
    })
      .then((data) => {
        toast.success("Updated");
        if (action === "impersonate" && data && typeof data === "object" && "redirect" in data) {
          window.location.href = String((data as { redirect: string }).redirect);
          return;
        }
        load();
        onChanged();
      })
      .catch(notifyError);

  return (
    <DetailBlock>
      <p>{String(item.name ?? "—")}</p>
      <p className="text-muted-foreground">{String(item.email ?? "")}</p>
      <RoleBadge role={String(item.role)} />
      <p>Status: {item.bannedAt ? "blocked" : "active"}</p>
      <p>Source: {String(item.acquisitionSource ?? "—")}</p>
      <p>Source note: {String(item.acquisitionNote ?? "—")}</p>
      <p>Source answered: {String(item.acquisitionAnsweredAt ?? "—")}</p>
      <p>Rating: {String(item.productRating ?? "—")}</p>
      <p>Rating note: {String(item.productRatingMessage ?? "—")}</p>
      <p>Rated at: {String(item.productRatedAt ?? "—")}</p>
      <p>Rating dismissed: {String(item.ratingDismissedAt ?? "—")}</p>
      <GenerationLimitEditor
        userId={id}
        canWrite={permissions.includes("users.write")}
        generationLimit={
          typeof item.generationLimit === "number" ? item.generationLimit : null
        }
        quota={
          item.quota as
            | {
                used: number;
                limit: number | null;
                remaining: number | null;
                unlimited: boolean;
                source: string;
              }
            | undefined
        }
        onSaved={() => {
          load();
          onChanged();
        }}
      />
      <div className="flex flex-wrap gap-2">
        <PermissionGate allow={permissions.includes("users.write")}>
          <Button
            variant="destructive"
            onClick={() => setConfirm(item.bannedAt ? "unblock" : "block")}
          >
            {item.bannedAt ? "Unblock" : "Block"}
          </Button>
          <Button variant="secondary" onClick={() => setConfirm("reset")}>
            Reset sessions
          </Button>
        </PermissionGate>
        <PermissionGate allow={permissions.includes("users.role")}>
          <Button
            variant="secondary"
            onClick={() => {
              const role = window.prompt("Role: USER ADMIN MODERATOR SUPPORT ANALYST", String(item.role));
              if (!role) return;
              void run("role", { role, reason: "role change" });
            }}
          >
            Change role
          </Button>
        </PermissionGate>
        <PermissionGate allow={permissions.includes("users.impersonate")}>
          <Button variant="secondary" onClick={() => setConfirm("impersonate")}>
            Impersonate
          </Button>
        </PermissionGate>
      </div>
      <p className="text-muted-foreground">Sessions</p>
      <ul>
        {((item.sessions as { id: string; createdAt: string }[]) ?? []).map((session) => (
          <li key={session.id}>{session.createdAt}</li>
        ))}
      </ul>
      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm ?? ""}
        danger={confirm === "block" || confirm === "impersonate"}
        checkboxLabel={
          confirm === "impersonate"
            ? "I understand this starts an audited impersonation session"
            : undefined
        }
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
        onConfirm={() => {
          if (!confirm) return;
          void run(confirm);
          setConfirm(null);
        }}
      />
    </DetailBlock>
  );
}

export function CanvasesModule({ permissions }: { permissions: string[] }) {
  return (
    <AdminListPage
      resource="canvases"
      title="Canvases"
      filters={[
        {
          key: "status",
          label: "Status",
          options: [
            { value: "active", label: "Active" },
            { value: "trashed", label: "Trashed" },
            { value: "blocked", label: "Blocked" },
          ],
        },
        {
          key: "visibility",
          label: "Visibility",
          options: [
            { value: "public", label: "Public" },
            { value: "private", label: "Private" },
          ],
        },
      ]}
      bulkActions={
        permissions.includes("canvases.write")
          ? [
              {
                id: "restore",
                label: "Restore",
                run: async (ids) => {
                  await adminFetch("canvases/bulk", {
                    method: "POST",
                    body: JSON.stringify({ action: "restore", ids }),
                  });
                },
              },
              {
                id: "delete",
                label: "Trash",
                danger: true,
                confirmPhrase: "DELETE",
                run: async (ids, confirm) => {
                  await adminFetch("canvases/bulk", {
                    method: "POST",
                    body: JSON.stringify({ action: "delete", ids, confirm }),
                  });
                },
              },
            ]
          : undefined
      }
      columns={[
        { key: "title", header: "Title", render: (row) => cell(row.title) },
        { key: "owner", header: "Owner", render: (row) => nested(row.owner, "email") },
        { key: "public", header: "Public", render: (row) => (row.isPublic ? "yes" : "no") },
        {
          key: "status",
          header: "Status",
          render: (row) => (row.blockedAt ? "blocked" : row.trashedAt ? "trashed" : "active"),
        },
      ]}
      renderDetail={(id, _c, reload) => (
        <CanvasDetail id={id} canWrite={permissions.includes("canvases.write")} onChanged={reload} />
      )}
    />
  );
}

function CanvasDetail({
  id,
  canWrite,
  onChanged,
}: {
  id: string;
  canWrite: boolean;
  onChanged: () => void;
}) {
  const [item, setItem] = React.useState<Record<string, unknown> | null>(null);
  React.useEffect(() => {
    void adminFetch<{ item: Record<string, unknown> }>(`canvases/${id}`).then((data) =>
      setItem(data.item),
    );
  }, [id]);
  if (!item) return <TableSkeleton rows={4} />;
  const act = (action: string, extra?: object) =>
    adminFetch(`canvases/${id}/${action}`, {
      method: "POST",
      body: JSON.stringify({ reason: "moderation", ...extra }),
    })
      .then(() => {
        toast.success("Updated");
        onChanged();
      })
      .catch(notifyError);
  return (
    <DetailBlock>
      <p>{String(item.title)}</p>
      <p className="text-muted-foreground">Read-only · {String(item.objectCount)} objects</p>
      <p className="text-muted-foreground">Trashed objects</p>
      <ul>
        {((item.trashObjects as { id: string; label: string; kind: string; trashedAt: string }[]) ?? []).map(
          (row) => (
            <li key={row.id}>
              {row.label} · {row.kind} · {row.trashedAt}
            </li>
          ),
        )}
      </ul>
      <p>{String(item.previewNote ?? "")}</p>
      {canWrite ? (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => void act("restore")}>
            Restore
          </Button>
          <Button variant="secondary" onClick={() => void act("block")}>
            Block
          </Button>
          <Button variant="destructive" onClick={() => void act("delete")}>
            Trash
          </Button>
        </div>
      ) : null}
    </DetailBlock>
  );
}

export function ChatsModule() {
  return (
    <AdminListPage
      resource="chats"
      title="Chats"
      columns={[
        { key: "title", header: "Title", render: (row) => cell(row.title) },
        { key: "canvas", header: "Canvas", render: (row) => nested(row.canvas, "title") },
        { key: "owner", header: "Owner", render: (row) => nested(row.owner, "email") },
        { key: "messages", header: "Messages", render: (row) => cell(row.messages) },
        {
          key: "trash",
          header: "Trash",
          render: (row) => (row.archivedAt ? "trashed" : "active"),
        },
      ]}
      renderDetail={(id) => <ChatDetail id={id} />}
    />
  );
}

function ChatDetail({ id }: { id: string }) {
  const [item, setItem] = React.useState<{
    title: string;
    archivedAt?: string | null;
    messages: { id: string; role: string; content: string }[];
  } | null>(null);
  React.useEffect(() => {
    void adminFetch<{ item: typeof item }>(`chats/${id}`).then((data) => setItem(data.item));
  }, [id]);
  if (!item) return <TableSkeleton rows={4} />;
  return (
    <DetailBlock>
      <p>{item.title}</p>
      <p className="text-muted-foreground">
        Read-only transcript
        {"archivedAt" in item && item.archivedAt ? " · trashed" : ""}
      </p>
      <ul className="flex max-h-[60vh] flex-col gap-2 overflow-auto">
        {item.messages.map((message) => (
          <li key={message.id} className="rounded-md bg-muted/30 p-2">
            <p className="text-[12px] text-muted-foreground">{message.role}</p>
            <p className="whitespace-pre-wrap">{message.content}</p>
          </li>
        ))}
      </ul>
    </DetailBlock>
  );
}

export function GalleryModule({ permissions }: { permissions: string[] }) {
  return (
    <AdminListPage
      resource="gallery"
      title="Public gallery"
      filters={[
        {
          key: "status",
          label: "Status",
          options: ["PENDING", "APPROVED", "REJECTED", "REMOVED", "all"].map((value) => ({
            value,
            label: value,
          })),
        },
      ]}
      bulkActions={
        permissions.includes("gallery.moderate")
          ? [
              {
                id: "approve",
                label: "Approve",
                run: async (ids) => {
                  await adminFetch("gallery/bulk", {
                    method: "POST",
                    body: JSON.stringify({ action: "approve", ids }),
                  });
                },
              },
              {
                id: "reject",
                label: "Reject",
                danger: true,
                checkboxLabel: "Reject selected works",
                run: async (ids) => {
                  await adminFetch("gallery/bulk", {
                    method: "POST",
                    body: JSON.stringify({ action: "reject", ids, reason: "bulk reject" }),
                  });
                },
              },
            ]
          : undefined
      }
      columns={[
        {
          key: "preview",
          header: "Preview",
          render: (row) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={String(row.previewSrc ?? "")} alt="" className="h-10 w-10 rounded-md object-cover" />
          ),
        },
        { key: "title", header: "Title", render: (row) => cell(row.title) },
        { key: "status", header: "Status", render: (row) => cell(row.moderationStatus) },
        { key: "featured", header: "Featured", render: (row) => (row.featured ? "yes" : "no") },
      ]}
      renderDetail={(id, _c, reload) => (
        <GalleryDetail
          id={id}
          canModerate={permissions.includes("gallery.moderate")}
          onChanged={reload}
        />
      )}
    />
  );
}

function GalleryDetail({
  id,
  canModerate,
  onChanged,
}: {
  id: string;
  canModerate: boolean;
  onChanged: () => void;
}) {
  const [item, setItem] = React.useState<{
    title: string;
    slides: string[];
    previewSrc: string;
  } | null>(null);
  React.useEffect(() => {
    void adminFetch<{ item: typeof item }>(`gallery/${id}`).then((data) => setItem(data.item));
  }, [id]);
  if (!item) return <TableSkeleton rows={4} />;
  const act = (action: string) =>
    adminFetch(`gallery/${id}/${action}`, {
      method: "POST",
      body: JSON.stringify({ action, reason: "moderation" }),
    })
      .then(() => {
        toast.success("Updated");
        onChanged();
      })
      .catch(notifyError);
  return (
    <DetailBlock>
      <p>{item.title}</p>
      <div className="flex gap-2 overflow-x-auto">
        {(item.slides.length ? item.slides : [item.previewSrc]).map((src) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt="" className="h-24 rounded-md object-cover" />
        ))}
      </div>
      {canModerate ? (
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void act("approve")}>Approve</Button>
          <Button variant="secondary" onClick={() => void act("reject")}>
            Reject
          </Button>
          <Button variant="secondary" onClick={() => void act("feature")}>
            Feature
          </Button>
          <Button variant="destructive" onClick={() => void act("remove")}>
            Remove
          </Button>
        </div>
      ) : null}
    </DetailBlock>
  );
}

export function AssetsModule({ permissions }: { permissions: string[] }) {
  const [usage, setUsage] = React.useState<{ bytes: number; count: number; orphans: number } | null>(null);
  React.useEffect(() => {
    void adminFetch<{ usage: typeof usage }>("assets/usage").then((data) => setUsage(data.usage));
  }, []);
  return (
    <div className="flex flex-col gap-4">
      {usage ? (
        <p className="text-[13px] text-muted-foreground">
          {usage.count} assets · {usage.orphans} without folder · {usage.bytes} bytes
        </p>
      ) : null}
      {permissions.includes("assets.write") ? (
        <Button
          variant="secondary"
          onClick={() => {
            if (!window.confirm("Trash orphan assets with no folder and no public work?")) return;
            void adminFetch("assets", {
              method: "POST",
              body: JSON.stringify({ action: "cleanup", confirm: "DELETE" }),
            })
              .then(() => toast.success("Cleanup queued"))
              .catch(notifyError);
          }}
        >
          Orphan cleanup
        </Button>
      ) : null}
      <AdminListPage
        resource="assets"
        title="Assets"
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { value: "active", label: "Active" },
              { value: "orphan", label: "Orphans" },
              { value: "trashed", label: "Trashed" },
            ],
          },
        ]}
        bulkActions={
          permissions.includes("assets.write")
            ? [
                {
                  id: "restore",
                  label: "Restore",
                  run: async (ids) => {
                    await adminFetch("assets", {
                      method: "POST",
                      body: JSON.stringify({ action: "restore", ids }),
                    });
                  },
                },
                {
                  id: "delete",
                  label: "Trash",
                  danger: true,
                  confirmPhrase: "DELETE",
                  run: async (ids, confirm) => {
                    await adminFetch("assets", {
                      method: "POST",
                      body: JSON.stringify({ action: "delete", ids, confirm }),
                    });
                  },
                },
              ]
            : undefined
        }
        columns={[
          {
            key: "preview",
            header: "Preview",
            render: (row) =>
              row.preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={String(row.preview)} alt="" className="h-10 w-10 rounded-md object-cover" />
              ) : (
                "—"
              ),
          },
          { key: "name", header: "Name", render: (row) => cell(row.name) },
          { key: "owner", header: "Owner", render: (row) => nested(row.owner, "email") },
          { key: "bytes", header: "Bytes", render: (row) => cell(row.bytes) },
          {
            key: "trash",
            header: "Trash",
            render: (row) => (row.trashedAt ? "trashed" : "active"),
          },
        ]}
      />
      <FoldersTree canWrite={permissions.includes("assets.write")} />
    </div>
  );
}

function FoldersTree({ canWrite }: { canWrite: boolean }) {
  const [items, setItems] = React.useState<
    { id: string; name: string; parentId: string | null; assets: number; trashedAt: string | null }[]
  >([]);
  React.useEffect(() => {
    void adminFetch<{ items: typeof items }>("folders").then((data) => setItems(data.items));
  }, []);
  return (
    <div className="rounded-md bg-muted/20 p-3">
      <p className="mb-2 text-[13px] text-muted-foreground">Folders</p>
      {items.length === 0 ? <EmptyState title="No folders" /> : null}
      <ul className="flex flex-col gap-1">
        {items.map((folder) => (
          <li key={folder.id} className="flex items-center justify-between text-[13px]">
            <span>
              {folder.parentId ? "↳ " : ""}
              {folder.name} · {folder.assets}
              {folder.trashedAt ? " · trashed" : ""}
            </span>
            {canWrite ? (
              <Button
                variant="ghost"
                onClick={() =>
                  void adminFetch("folders", {
                    method: "POST",
                    body: JSON.stringify({
                      action: folder.trashedAt ? "restore" : "delete",
                      ids: [folder.id],
                      confirm: "DELETE",
                    }),
                  }).catch(notifyError)
                }
              >
                {folder.trashedAt ? "Restore" : "Trash"}
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ConnectorsModule() {
  return (
    <AdminListPage
      resource="connectors"
      title="Connectors"
      columns={[
        { key: "provider", header: "Provider", render: (row) => cell(row.provider) },
        { key: "status", header: "Status", render: (row) => cell(row.status) },
        { key: "owner", header: "Owner", render: (row) => nested(row.owner, "email") },
        { key: "error", header: "Error", render: (row) => cell(row.errorMessage) },
      ]}
      renderDetail={(id) => (
        <div className="pt-2">
          <Button asChild variant="secondary">
            <Link href={`/admin/connectors/${id}`}>Open connector</Link>
          </Button>
        </div>
      )}
    />
  );
}

export function ConnectorDetail({
  id,
  canWrite,
}: {
  id: string;
  canWrite: boolean;
}) {
  const [item, setItem] = React.useState<Record<string, unknown> | null>(null);
  const load = React.useCallback(() => {
    void adminFetch<{ item: Record<string, unknown> }>(`connectors/${id}`).then((data) =>
      setItem(data.item),
    );
  }, [id]);
  React.useEffect(() => {
    load();
  }, [load]);
  if (!item) return <TableSkeleton rows={6} />;
  return (
    <DetailBlock>
      <h1 className="text-[20px]">{String(item.displayName || item.provider)}</h1>
      <p>Status: {String(item.status)}</p>
      <p>Scopes: {((item.scopes as string[]) ?? []).join(", ") || "—"}</p>
      <p>Error: {String(item.errorMessage ?? "—")}</p>
      {canWrite ? (
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              void adminFetch(`connectors/${id}/reconnect`, { method: "POST", body: "{}" })
                .then(load)
                .catch(notifyError)
            }
          >
            Mark reconnect
          </Button>
          <Button
            variant="destructive"
            onClick={() =>
              void adminFetch(`connectors/${id}/disconnect`, { method: "POST", body: "{}" })
                .then(load)
                .catch(notifyError)
            }
          >
            Disconnect
          </Button>
        </div>
      ) : null}
      <ConnectorChart
        title="Usage and errors"
        data={(item.series as Record<string, string | number>[]) ?? []}
        xKey="day"
        series={[
          { key: "events", label: "Events", color: "var(--foreground)" },
          { key: "errors", label: "Errors", color: "var(--destructive)" },
        ]}
      />
      <ul>
        {((item.logs as { id: string; kind: string; createdAt: string }[]) ?? []).map((log) => (
          <li key={log.id}>
            {log.createdAt} · {log.kind}
          </li>
        ))}
      </ul>
    </DetailBlock>
  );
}

export function BrandKitsModule({ permissions }: { permissions: string[] }) {
  return (
    <AdminListPage
      resource="brand-kits"
      title="Brand kits"
      columns={[
        { key: "name", header: "Name", render: (row) => cell(row.name) },
        { key: "owner", header: "Owner", render: (row) => nested(row.owner, "email") },
        { key: "published", header: "Published", render: (row) => (row.published ? "yes" : "no") },
        {
          key: "trash",
          header: "Trash",
          render: (row) => (row.trashedAt ? "trashed" : "active"),
        },
      ]}
      renderDetail={(id, _c, reload) => (
        <BrandDetail id={id} canWrite={permissions.includes("brand.write")} onChanged={reload} />
      )}
    />
  );
}

function BrandDetail({
  id,
  canWrite,
  onChanged,
}: {
  id: string;
  canWrite: boolean;
  onChanged: () => void;
}) {
  const [item, setItem] = React.useState<Record<string, unknown> | null>(null);
  const load = () =>
    adminFetch<{ item: Record<string, unknown> }>(`brand-kits/${id}`).then((data) =>
      setItem(data.item),
    );
  React.useEffect(() => {
    void load();
    // load is recreated each render; id is the fetch key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  if (!item) return <TableSkeleton rows={4} />;
  return (
    <DetailBlock>
      <Input
        defaultValue={String(item.name)}
        disabled={!canWrite}
        onBlur={(event) => {
          if (!canWrite) return;
          void adminFetch(`brand-kits/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ name: event.target.value }),
          })
            .then(() => {
              onChanged();
              toast.success("Saved");
            })
            .catch(notifyError);
        }}
      />
      {canWrite ? (
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              void adminFetch(`brand-kits/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ published: !item.published }),
              }).then(() => {
                void load();
                onChanged();
              })
            }
          >
            {item.published ? "Unpublish" : "Publish"}
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              void adminFetch(`brand-kits/${id}/save-as-skill`, { method: "POST", body: "{}" })
                .then(() => toast.success("Skill created"))
                .catch(notifyError)
            }
          >
            Save as skill
          </Button>
        </div>
      ) : null}
    </DetailBlock>
  );
}

export function SkillsModule({ permissions }: { permissions: string[] }) {
  return (
    <AdminListPage
      resource="skills"
      title="Skills"
      columns={[
        { key: "name", header: "Name", render: (row) => cell(row.name) },
        { key: "kind", header: "Kind", render: (row) => cell(row.kind) },
        { key: "published", header: "Published", render: (row) => (row.published ? "yes" : "no") },
        {
          key: "trash",
          header: "Trash",
          render: (row) => (row.trashedAt ? "trashed" : "active"),
        },
      ]}
      renderDetail={(id, _c, reload) => (
        <SkillDetail id={id} canWrite={permissions.includes("brand.write")} onChanged={reload} />
      )}
    />
  );
}

function SkillDetail({
  id,
  canWrite,
  onChanged,
}: {
  id: string;
  canWrite: boolean;
  onChanged: () => void;
}) {
  const [item, setItem] = React.useState<Record<string, unknown> | null>(null);
  React.useEffect(() => {
    void adminFetch<{ item: Record<string, unknown> }>(`skills/${id}`).then((data) =>
      setItem(data.item),
    );
  }, [id]);
  if (!item) return <TableSkeleton rows={4} />;
  return (
    <DetailBlock>
      <p>{String(item.name)}</p>
      <textarea
        className="min-h-32 rounded-md bg-muted/40 p-3 text-[13px]"
        defaultValue={String(item.prompt ?? "")}
        disabled={!canWrite}
        onBlur={(event) => {
          if (!canWrite) return;
          void adminFetch(`skills/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ prompt: event.target.value }),
          })
            .then(() => {
              toast.success("Saved");
              onChanged();
            })
            .catch(notifyError);
        }}
      />
      {canWrite ? (
        <Button
          variant="secondary"
          onClick={() =>
            void adminFetch(`skills/${id}`, {
              method: "PATCH",
              body: JSON.stringify({ published: !item.published }),
            }).then(onChanged)
          }
        >
          {item.published ? "Unpublish" : "Publish"}
        </Button>
      ) : null}
    </DetailBlock>
  );
}

export function JobsModule({ permissions }: { permissions: string[] }) {
  return (
    <AdminListPage
      resource="jobs"
      title="Generations"
      filters={[
        {
          key: "status",
          label: "Status",
          options: ["QUEUED", "RUNNING", "SUCCESS", "FAILED", "RETRYING"].map((value) => ({
            value,
            label: value,
          })),
        },
      ]}
      columns={[
        { key: "kind", header: "Kind", render: (row) => cell(row.kind) },
        { key: "status", header: "Status", render: (row) => cell(row.status) },
        { key: "owner", header: "User", render: (row) => nested(row.owner, "email") },
        { key: "model", header: "Model", render: (row) => cell(row.modelId) },
        {
          key: "cost",
          header: "Cost",
          render: (row) =>
            row.costUsd == null ? "not reported" : String(row.costUsd),
        },
      ]}
      renderDetail={(id) => <JobDetail id={id} canWrite={permissions.includes("jobs.write")} />}
    />
  );
}

function JobDetail({ id, canWrite }: { id: string; canWrite: boolean }) {
  return (
    <DetailBlock>
      <p>Job {id}</p>
      <p className="text-muted-foreground">
        Retry marks the job. Generation still runs in the user studio session.
      </p>
      {canWrite ? (
        <Button
          variant="secondary"
          onClick={() =>
            void adminFetch(`jobs/${id}/retry`, { method: "POST", body: "{}" })
              .then((data) => toast.message(String((data as { note?: string }).note ?? "Marked")))
              .catch(notifyError)
          }
        >
          Retry
        </Button>
      ) : null}
    </DetailBlock>
  );
}

export function FeedbackModule() {
  return (
    <AdminListPage
      resource="feedback"
      title="Feedback"
      columns={[
        { key: "reason", header: "Reason", render: (row) => cell(row.reason) },
        { key: "sentiment", header: "Sentiment", render: (row) => cell(row.sentiment) },
        { key: "message", header: "Message", render: (row) => cell(row.message) },
        { key: "owner", header: "User", render: (row) => nested(row.owner, "email") },
        { key: "source", header: "Source", render: (row) => cell(row.acquisitionSource) },
        { key: "rating", header: "Rating", render: (row) => cell(row.productRating) },
        { key: "created", header: "Created", render: (row) => cell(row.createdAt) },
      ]}
    />
  );
}

export function ReportsModule({ permissions }: { permissions: string[] }) {
  return (
    <AdminListPage
      resource="reports"
      title="Reports"
      filters={[
        {
          key: "status",
          label: "Status",
          options: ["OPEN", "RESOLVED", "REJECTED", "all"].map((value) => ({
            value,
            label: value,
          })),
        },
      ]}
      columns={[
        { key: "reason", header: "Reason", render: (row) => cell(row.reason) },
        { key: "target", header: "Target", render: (row) => `${cell(row.targetKind)}:${cell(row.targetId)}` },
        { key: "status", header: "Status", render: (row) => cell(row.status) },
        { key: "source", header: "Source", render: (row) => cell(row.source) },
      ]}
      renderDetail={(id, _c, reload) => (
        <ReportDetail
          id={id}
          canWrite={permissions.includes("reports.write")}
          onChanged={reload}
        />
      )}
    />
  );
}

function ReportDetail({
  id,
  canWrite,
  onChanged,
}: {
  id: string;
  canWrite: boolean;
  onChanged: () => void;
}) {
  if (!canWrite) return <p className="text-[13px]">Read only</p>;
  return (
    <DetailBlock>
      <p>Report {id}</p>
      <div className="flex gap-2">
        <Button
          onClick={() =>
            void adminFetch(`reports/${id}/resolve`, {
              method: "POST",
              body: JSON.stringify({ reason: "resolved" }),
            })
              .then(onChanged)
              .catch(notifyError)
          }
        >
          Resolve
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            void adminFetch(`reports/${id}/reject`, {
              method: "POST",
              body: JSON.stringify({ reason: "rejected" }),
            })
              .then(onChanged)
              .catch(notifyError)
          }
        >
          Reject
        </Button>
      </div>
    </DetailBlock>
  );
}

export function AuditModule() {
  const [diff, setDiff] = React.useState<{ before: unknown; after: unknown } | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <AdminListPage
        resource="audit"
        title="Audit log"
        exportable
        columns={[
          { key: "createdAt", header: "When", render: (row) => cell(row.createdAt) },
          { key: "actor", header: "Actor", render: (row) => nested(row.actor, "email") },
          { key: "action", header: "Action", render: (row) => cell(row.action) },
          { key: "entity", header: "Entity", render: (row) => `${cell(row.entityKind)}:${cell(row.entityId)}` },
        ]}
        renderDetail={(id) => <AuditDetail id={id} onDiff={setDiff} />}
      />
      {diff ? <JsonDiff before={diff.before} after={diff.after} /> : null}
    </div>
  );
}

function AuditDetail({
  id,
  onDiff,
}: {
  id: string;
  onDiff: (value: { before: unknown; after: unknown }) => void;
}) {
  React.useEffect(() => {
    void adminFetch<{ items: { id: string; before: unknown; after: unknown }[] }>(
      `audit?q=${encodeURIComponent(id)}`,
    ).then((data) => {
      const row = data.items.find((item) => item.id === id) ?? data.items[0];
      if (row) onDiff({ before: row.before, after: row.after });
    });
  }, [id, onDiff]);
  return <p className="text-[13px] text-muted-foreground">Diff is shown below the table.</p>;
}

export function AnalyticsModule() {
  const [data, setData] = React.useState<Record<string, unknown> | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  React.useEffect(() => {
    void adminFetch<Record<string, unknown>>("analytics?period=30d")
      .then(setData)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed"));
  }, []);
  if (error) return <ErrorState message={error} />;
  if (!data) return <TableSkeleton rows={5} />;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h1 className="text-[20px]">Analytics</h1>
        <Button
          variant="secondary"
          onClick={() =>
            void adminFetch<string>("analytics?export=csv").then((csv) =>
              downloadText("analytics.csv", csv),
            )
          }
        >
          Export CSV
        </Button>
      </div>
      <p className="text-[13px]">Users: {String(data.users)}</p>
      <p className="text-[13px]">Generations: {String(data.generations)}</p>
      <p className="text-[13px]">
        Success rate: {(Number(data.successRate) * 100).toFixed(1)}%
      </p>
      <p className="text-[13px]">
        Retention: {(Number(data.retention) * 100).toFixed(1)}%
      </p>
      <p className="text-[13px] text-muted-foreground">
        {String((data.phased as { cost?: string } | undefined)?.cost ?? "")}
      </p>
    </div>
  );
}

export function SettingsModule({ permissions }: { permissions: string[] }) {
  const [settings, setSettings] = React.useState<Record<string, unknown> | null>(null);
  const [flags, setFlags] = React.useState<{ id: string; key: string; enabled: boolean }[]>([]);
  const canWrite = permissions.includes("settings.write");
  const load = () => {
    void adminFetch<{ settings: Record<string, unknown> }>("settings").then((data) =>
      setSettings(data.settings),
    );
    void adminFetch<{ items: typeof flags }>("flags").then((data) => setFlags(data.items));
  };
  React.useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!settings) return <TableSkeleton rows={5} />;
  return (
    <div className="flex max-w-xl flex-col gap-4">
      <h1 className="text-[20px]">Settings</h1>
      <label className="flex items-center justify-between text-[13px]">
        Maintenance mode
        <Switch
          checked={Boolean(settings.maintenanceMode)}
          disabled={!canWrite}
          onCheckedChange={(checked) =>
            void adminFetch("settings", {
              method: "PATCH",
              body: JSON.stringify({ maintenanceMode: checked }),
            }).then(load)
          }
        />
      </label>
      <label className="flex items-center justify-between text-[13px]">
        Gallery moderation
        <Switch
          checked={Boolean(settings.galleryRequireModeration)}
          disabled={!canWrite}
          onCheckedChange={(checked) =>
            void adminFetch("settings", {
              method: "PATCH",
              body: JSON.stringify({ galleryRequireModeration: checked }),
            }).then(load)
          }
        />
      </label>
      <label className="flex flex-col gap-1 text-[13px]">
        Default daily generation limit
        <Input
          type="number"
          defaultValue={Number(settings.dailyGenerationLimit)}
          disabled={!canWrite}
          onBlur={(event) =>
            void adminFetch("settings", {
              method: "PATCH",
              body: JSON.stringify({ dailyGenerationLimit: Number(event.target.value) }),
            }).then(load)
          }
        />
      </label>
      <h2 className="text-[16px]">Feature flags</h2>
      {flags.map((flag) => (
        <label key={flag.id} className="flex items-center justify-between text-[13px]">
          {flag.key}
          <Switch
            checked={flag.enabled}
            disabled={!canWrite}
            onCheckedChange={(checked) =>
              void adminFetch("flags", {
                method: "POST",
                body: JSON.stringify({ key: flag.key, enabled: checked }),
              }).then(load)
            }
          />
        </label>
      ))}
      {canWrite ? (
        <Button
          variant="secondary"
          onClick={() => {
            const key = window.prompt("Flag key");
            if (!key) return;
            void adminFetch("flags", {
              method: "POST",
              body: JSON.stringify({ key, enabled: false }),
            }).then(load);
          }}
        >
          Add flag
        </Button>
      ) : null}
    </div>
  );
}

export function StylesModule({ permissions }: { permissions: string[] }) {
  const [items, setItems] = React.useState<
    {
      key: string;
      enabled: boolean;
      sortOrder: number;
      themes: { themeKey: string; title: Record<string, string>; enabled: boolean }[];
    }[]
  >([]);
  const canWrite = permissions.includes("styles.write");
  const load = () =>
    adminFetch<{ items: typeof items }>("styles").then((data) => setItems(data.items));
  React.useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (items.length === 0) return <TableSkeleton rows={6} />;
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-[20px]">Style chips</h1>
      {items.map((chip) => (
        <div key={chip.key} className="rounded-md bg-muted/20 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[14px]">{chip.key}</p>
            <div className="flex items-center gap-2">
              {canWrite ? (
                <>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      void adminFetch("styles", {
                        method: "PATCH",
                        body: JSON.stringify({
                          key: chip.key,
                          sortOrder: Math.max(0, chip.sortOrder - 1),
                        }),
                      }).then(load)
                    }
                  >
                    Up
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      void adminFetch("styles", {
                        method: "PATCH",
                        body: JSON.stringify({
                          key: chip.key,
                          sortOrder: chip.sortOrder + 1,
                        }),
                      }).then(load)
                    }
                  >
                    Down
                  </Button>
                </>
              ) : null}
              <Switch
                checked={chip.enabled}
                disabled={!canWrite}
                onCheckedChange={(checked) =>
                  void adminFetch("styles", {
                    method: "PATCH",
                    body: JSON.stringify({ key: chip.key, enabled: checked }),
                  }).then(load)
                }
              />
            </div>
          </div>
          <p className="mt-2 text-[12px] text-muted-foreground">
            {chip.themes.length} / 15 themes
          </p>
          <ul className="mt-2 flex flex-col gap-1">
            {chip.themes.map((theme) => (
              <li key={theme.themeKey} className="text-[13px]">
                {theme.title.en || theme.title.ru || theme.themeKey}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
