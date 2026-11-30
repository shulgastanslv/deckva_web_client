"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUndoIcon as Restore } from "@/components/icons/arrow-undo";
import { TrashIcon as Trash2 } from "@/components/icons/trash";
import { useTranslations } from "next-intl";

import {
  deleteProjectRevision,
  listProjectRevisions,
  restoreProjectRevision,
  type ProjectRevisionListItem,
} from "@/actions/projects";
import { Button } from "@/components/ui/button";
import { useSlidesController } from "@/context/canvas-manager";
import { useCanvasStore } from "@/store/useCanvasStore";

function formatWhen(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ChangeHistoryPanel({
  active,
  onRestored,
}: {
  active: boolean;
  onRestored?: () => void;
}) {
  const t = useTranslations("editor.history");
  const projectId = useCanvasStore((s) => s.currentProjectId);
  const showHistoryHint = useCanvasStore((s) => s.showHistoryHint);
  const slidesController = useSlidesController();
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [revisions, setRevisions] = useState<ProjectRevisionListItem[]>([]);

  const refresh = useCallback(async () => {
    if (!projectId) {
      setRevisions([]);
      return;
    }
    setLoading(true);
    try {
      const res = await listProjectRevisions(projectId);
      if (res.success) setRevisions(res.revisions);
      else setRevisions([]);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (!active) return;
    void refresh();
  }, [active, refresh]);

  const onRestore = async (id: string) => {
    if (!projectId || busyId) return;
    setBusyId(id);
    try {
      const res = await restoreProjectRevision(projectId, id);
      if (!res.success) return;
      useCanvasStore.getState().loadProjectState(res.project);
      await slidesController?.loadCurrent();
      useCanvasStore.getState().markSaved();
      onRestored?.();
    } finally {
      setBusyId(null);
    }
  };

  const onDelete = async (id: string) => {
    if (!projectId || busyId) return;
    setBusyId(id);
    try {
      const res = await deleteProjectRevision(projectId, id);
      if (res.success) {
        setRevisions((list) => list.filter((item) => item.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="border-t border-border/50">
      <p className="px-4 pt-3.5 text-[13px] font-medium text-foreground">{t("title")}</p>

      <div className="max-h-56 overflow-y-auto px-2 py-2">
        {loading ? (
          <p className="px-2 py-2 text-[13px] text-muted-foreground">{t("restoring")}</p>
        ) : revisions.length === 0 ? (
          <p className="px-2 py-2 text-[13px] text-muted-foreground">{t("empty")}</p>
        ) : (
          revisions.map((item) => {
            const busy = busyId === item.id;
            return (
              <div
                key={item.id}
                className="flex items-center gap-2 rounded-md px-2 py-2 hover:bg-muted/50"
              >
                <div className="size-10 shrink-0 overflow-hidden rounded-md bg-muted/50">
                  {item.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.thumbnail}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-normal text-foreground">
                    {item.title}
                  </p>
                  <p className="truncate text-[12px] text-muted-foreground">
                    {t("savedAt", { time: formatWhen(item.createdAt) })}
                    {" · "}
                    {item.slideCount}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    title={t("restore")}
                    aria-label={t("restore")}
                    disabled={busy}
                    onClick={() => void onRestore(item.id)}
                    className="size-8 rounded-md text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  >
                    <Restore className="size-4 stroke-[1.5]" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    title={t("delete")}
                    aria-label={t("delete")}
                    disabled={busy}
                    onClick={() => void onDelete(item.id)}
                    className="size-8 rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-4 stroke-[1.5]" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showHistoryHint ? (
        <p className="px-4 pb-3.5 text-[12px] leading-snug text-muted-foreground">
          {t("saveHint")}
        </p>
      ) : null}
    </div>
  );
}
