"use client";

import { useTranslations } from "next-intl";

import type { UserTrashContents } from "@/actions/trash";
import { Button } from "@/components/ui/button";

type Row = {
  id: string;
  title: string;
  meta: string;
};

function TrashSection({
  title,
  rows,
  busyId,
  restoreLabel,
  deleteLabel,
  onRestore,
  onDelete,
}: {
  title: string;
  rows: Row[];
  busyId: string | null;
  restoreLabel: string;
  deleteLabel: string;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  if (rows.length === 0) return null;
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-[13px] text-muted-foreground">{title}</h2>
      <ul className="flex flex-col">
        {rows.map((row) => (
          <li
            key={row.id}
            className="flex items-center gap-3 rounded-md px-1 py-2.5 hover:bg-muted/40"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] text-foreground">{row.title}</p>
              <p className="truncate text-[12px] text-muted-foreground">{row.meta}</p>
            </div>
            <Button
              type="button"
              variant="secondary"
              disabled={busyId === row.id}
              onClick={() => onRestore(row.id)}
            >
              {restoreLabel}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={busyId === row.id}
              onClick={() => onDelete(row.id)}
            >
              {deleteLabel}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function StudioTrashExtras({
  trash,
  query,
  busyId,
  formatDate,
  onRestore,
  onDelete,
}: {
  trash: UserTrashContents;
  query: string;
  busyId: string | null;
  formatDate: (value: string) => string;
  onRestore: (
    kind: "chat" | "asset" | "folder" | "object" | "brand" | "skill",
    id: string,
  ) => void;
  onDelete: (
    kind: "chat" | "asset" | "folder" | "object" | "brand" | "skill",
    id: string,
  ) => void;
}) {
  const t = useTranslations("studio.browse");
  const tMenu = useTranslations("studio.canvasMenu");
  const q = query.trim().toLowerCase();
  const match = (value: string) => !q || value.toLowerCase().includes(q);

  const chats = trash.chats
    .filter((row) => match(row.title) || match(row.canvasTitle))
    .map((row) => ({
      id: row.id,
      title: row.title.trim() || t("untitledChat"),
      meta: `${row.canvasTitle} · ${formatDate(row.trashedAt)}`,
    }));
  const objects = trash.objects
    .filter((row) => match(row.label) || match(row.canvasTitle))
    .map((row) => ({
      id: row.id,
      title: row.label,
      meta: `${row.kind} · ${row.canvasTitle} · ${formatDate(row.trashedAt)}`,
    }));
  const assets = trash.assets
    .filter((row) => match(row.name))
    .map((row) => ({
      id: row.id,
      title: row.name,
      meta: `${row.mimeType} · ${formatDate(row.trashedAt)}`,
    }));
  const folders = trash.folders
    .filter((row) => match(row.name))
    .map((row) => ({
      id: row.id,
      title: row.name,
      meta: formatDate(row.trashedAt),
    }));
  const brandKits = trash.brandKits
    .filter((row) => match(row.name))
    .map((row) => ({
      id: row.id,
      title: row.name,
      meta: formatDate(row.trashedAt),
    }));
  const skills = trash.skills
    .filter((row) => match(row.name))
    .map((row) => ({
      id: row.id,
      title: row.name,
      meta: formatDate(row.trashedAt),
    }));

  return (
    <div className="mt-6 flex flex-col gap-6">
      <TrashSection
        title={t("trashChats")}
        rows={chats}
        busyId={busyId}
        restoreLabel={tMenu("restore")}
        deleteLabel={tMenu("deleteForever")}
        onRestore={(id) => onRestore("chat", id)}
        onDelete={(id) => onDelete("chat", id)}
      />
      <TrashSection
        title={t("trashObjects")}
        rows={objects}
        busyId={busyId}
        restoreLabel={tMenu("restore")}
        deleteLabel={tMenu("deleteForever")}
        onRestore={(id) => onRestore("object", id)}
        onDelete={(id) => onDelete("object", id)}
      />
      <TrashSection
        title={t("trashAssets")}
        rows={assets}
        busyId={busyId}
        restoreLabel={tMenu("restore")}
        deleteLabel={tMenu("deleteForever")}
        onRestore={(id) => onRestore("asset", id)}
        onDelete={(id) => onDelete("asset", id)}
      />
      <TrashSection
        title={t("trashFolders")}
        rows={folders}
        busyId={busyId}
        restoreLabel={tMenu("restore")}
        deleteLabel={tMenu("deleteForever")}
        onRestore={(id) => onRestore("folder", id)}
        onDelete={(id) => onDelete("folder", id)}
      />
      <TrashSection
        title={t("trashBrandKits")}
        rows={brandKits}
        busyId={busyId}
        restoreLabel={tMenu("restore")}
        deleteLabel={tMenu("deleteForever")}
        onRestore={(id) => onRestore("brand", id)}
        onDelete={(id) => onDelete("brand", id)}
      />
      <TrashSection
        title={t("trashSkills")}
        rows={skills}
        busyId={busyId}
        restoreLabel={tMenu("restore")}
        deleteLabel={tMenu("deleteForever")}
        onRestore={(id) => onRestore("skill", id)}
        onDelete={(id) => onDelete("skill", id)}
      />
    </div>
  );
}

export function trashExtrasCount(trash: UserTrashContents | null): number {
  if (!trash) return 0;
  return (
    trash.chats.length +
    trash.assets.length +
    trash.folders.length +
    trash.objects.length +
    trash.brandKits.length +
    trash.skills.length
  );
}
