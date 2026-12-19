"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  archiveChatSession,
  deleteChatSession,
  duplicateChatSession,
  listRecentChats,
  renameChatSession,
  type RecentChatSessionDto,
} from "@/actions/chat";
import { createEmptyCanvas } from "@/actions/canvas";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import {
  GammaPageShell,
  gammaMainPad,
  gammaMobileTitle,
  gammaSideTitle,
} from "@/components/studio/ui/gamma-page-shell";
import { StudioConfirmDialog } from "@/components/studio/ui/studio-confirm-dialog";
import { StudioEmptyState } from "@/components/studio/ui/studio-empty-state";
import { StudioPageSkeleton } from "@/components/studio/ui/studio-page-skeleton";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { studioEditorPath } from "@/lib/keys";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 24;

function chatHref(session: RecentChatSessionDto) {
  return studioEditorPath(session.canvasId, session.id);
}

export function StudioChatsPage() {
  const t = useTranslations("studio.chatsPage");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const [sessions, setSessions] = useState<RecentChatSessionDto[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [archivedView, setArchivedView] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async (opts?: { cursor?: string; archived?: boolean }) => {
    const archived = opts?.archived ?? archivedView;
    const result = await listRecentChats({
      take: PAGE_SIZE,
      cursor: opts?.cursor,
      archived,
    });
    if (result.success === false) {
      toast.error(result.error);
      return null;
    }
    return result;
  };

  useEffect(() => {
    if (!signedIn) {
      setSessions([]);
      setFailed(false);
      setNextCursor(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    void load({ archived: archivedView }).then((result) => {
      if (cancelled) return;
      if (!result) {
        setFailed(true);
        setSessions([]);
        setLoading(false);
        return;
      }
      setSessions(result.sessions);
      setNextCursor(result.nextCursor);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
    // Reload when auth or archive filter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn, archivedView]);

  const createChat = async () => {
    if (!signedIn || creating) return;
    setCreating(true);
    try {
      const result = await createEmptyCanvas({
        title: t("newChatTitle"),
        isPublic: false,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      router.push(studioEditorPath(result.id));
    } finally {
      setCreating(false);
    }
  };

  const commitRename = async (session: RecentChatSessionDto) => {
    const next = renameDraft.trim();
    setRenameId(null);
    if (!next || next === session.title) return;
    setBusyId(session.id);
    try {
      const result = await renameChatSession({
        sessionId: session.id,
        title: next,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      setSessions((prev) =>
        prev.map((row) =>
          row.id === session.id ? { ...row, title: result.session.title } : row,
        ),
      );
      toast.success(t("renamed"));
    } finally {
      setBusyId(null);
    }
  };

  const duplicate = async (session: RecentChatSessionDto) => {
    setBusyId(session.id);
    try {
      const result = await duplicateChatSession({ sessionId: session.id });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      setSessions((prev) => {
        if (prev.some((row) => row.id === result.session.id)) return prev;
        return [result.session, ...prev];
      });
      toast.success(t("duplicated"));
    } finally {
      setBusyId(null);
    }
  };

  const archive = async (session: RecentChatSessionDto, archived: boolean) => {
    setBusyId(session.id);
    try {
      const result = await archiveChatSession({
        sessionId: session.id,
        archived,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      setSessions((prev) => prev.filter((row) => row.id !== session.id));
      toast.message(archived ? t("archived") : t("unarchived"));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    if (!deleteId) return;
    setBusyId(deleteId);
    try {
      const result = await deleteChatSession({ sessionId: deleteId });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      setSessions((prev) => prev.filter((row) => row.id !== deleteId));
      setDeleteId(null);
      toast.message(t("deleted"));
    } finally {
      setBusyId(null);
    }
  };

  const loadMore = async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const result = await load({ cursor: nextCursor });
      if (!result) return;
      setSessions((prev) => {
        const seen = new Set(prev.map((row) => row.id));
        return [
          ...prev,
          ...result.sessions.filter((row) => !seen.has(row.id)),
        ];
      });
      setNextCursor(result.nextCursor);
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <GammaPageShell
      mobileNavLabel={t("title")}
      mobileBar={<h1 className={gammaMobileTitle}>{t("title")}</h1>}
      sidebar={
        <>
          <h1 className={gammaSideTitle}>{t("title")}</h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground md:mt-2">
            {t("subtitle")}
          </p>
          <div className="mt-3 flex flex-col gap-2">
            <Button
              type="button"
              className="w-full"
              disabled={!signedIn || creating}
              onClick={() => void createChat()}
            >
              {t("newChat")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={() => setArchivedView((prev) => !prev)}
            >
              {archivedView ? t("showActive") : t("showArchived")}
            </Button>
          </div>
        </>
      }
    >
      <div className={gammaMainPad}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 md:hidden">
          <Button
            type="button"
            disabled={!signedIn || creating}
            onClick={() => void createChat()}
          >
            {t("newChat")}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setArchivedView((prev) => !prev)}
          >
            {archivedView ? t("showActive") : t("showArchived")}
          </Button>
        </div>

        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
        ) : loading ? (
          <StudioPageSkeleton />
        ) : failed ? (
          <StudioEmptyState
            illustration="chats"
            title={t("errorTitle")}
            description={tc("somethingWentWrong")}
            action={
              <Button
                type="button"
                variant="secondary"
                className="w-full sm:w-auto"
                onClick={() => {
                  setLoading(true);
                  setFailed(false);
                  void load().then((result) => {
                    if (!result) {
                      setFailed(true);
                      setLoading(false);
                      return;
                    }
                    setSessions(result.sessions);
                    setNextCursor(result.nextCursor);
                    setLoading(false);
                  });
                }}
              >
                {tc("tryAgain")}
              </Button>
            }
          />
        ) : sessions.length === 0 ? (
          <StudioEmptyState
            illustration="chats"
            title={archivedView ? t("archivedEmpty") : t("empty")}
            description={archivedView ? t("archivedEmptyHint") : t("emptyHint")}
            action={
              archivedView ? undefined : (
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full sm:w-auto"
                  disabled={creating}
                  onClick={() => void createChat()}
                >
                  {t("newChat")}
                </Button>
              )
            }
          />
        ) : (
          <>
            <ul className="flex flex-col divide-y divide-border/40">
              {sessions.map((session) => {
                const title = session.title.trim() || t("untitled");
                const canvas =
                  session.canvasTitle.trim() || tc("untitledCarousel");
                const renaming = renameId === session.id;
                return (
                  <li key={session.id} className="group">
                    <div className="flex min-h-14 items-center gap-2 px-1 py-2 sm:min-h-12 sm:rounded-md sm:px-2 sm:hover:bg-muted/40">
                      {renaming ? (
                        <Input
                          autoFocus
                          value={renameDraft}
                          aria-label={t("rename")}
                          disabled={busyId === session.id}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onBlur={() => void commitRename(session)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              (e.target as HTMLInputElement).blur();
                            }
                            if (e.key === "Escape") setRenameId(null);
                          }}
                          className="min-w-0 flex-1"
                        />
                      ) : (
                        <Link
                          href={chatHref(session)}
                          className="flex min-w-0 flex-1 items-center justify-between gap-3 py-1.5"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] text-foreground sm:text-[14px]">
                              {title}
                            </span>
                            <span className="mt-0.5 block truncate text-[12px] text-muted-foreground">
                              {canvas}
                            </span>
                          </span>
                          <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">
                            {new Date(session.updatedAt).toLocaleDateString(
                              locale,
                              {
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </span>
                        </Link>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={tc("more")}
                            disabled={busyId === session.id}
                            className={cn(
                              "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/20",
                              "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 data-[state=open]:opacity-100",
                            )}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreHorizontal className="size-5 stroke-[1.5]" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="min-w-44 rounded-2xl p-1.5"
                        >
                          <DropdownMenuItem
                            className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                            onSelect={() => {
                              setRenameDraft(session.title);
                              setRenameId(session.id);
                            }}
                          >
                            {t("rename")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                            onSelect={() => void duplicate(session)}
                          >
                            {t("duplicate")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                            onSelect={() =>
                              void archive(session, !archivedView)
                            }
                          >
                            {archivedView ? t("unarchive") : t("archive")}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal text-destructive focus:bg-muted/50 focus:text-destructive"
                            onSelect={() => setDeleteId(session.id)}
                          >
                            {t("delete")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </li>
                );
              })}
            </ul>
            {nextCursor ? (
              <div className="mt-4 flex justify-center">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={loadingMore}
                  onClick={() => void loadMore()}
                >
                  {loadingMore ? tc("loading") : t("loadMore")}
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>

      <StudioConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => {
          if (!open && !busyId) setDeleteId(null);
        }}
        title={t("deleteTitle")}
        description={t("deleteHint")}
        confirmLabel={tc("yes")}
        cancelLabel={tc("no")}
        busy={Boolean(busyId)}
        destructive
        onConfirm={() => void remove()}
      />
    </GammaPageShell>
  );
}
