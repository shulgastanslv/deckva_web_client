"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { MarkdownBody } from "@/components/chat/markdown-body";

import type { NotificationItem } from "@/actions/admin";
import {
  NotificationInbox,
  type InboxItem,
} from "@/components/studio/notification-inbox";
import { ProjectPreviewDialog } from "@/components/studio/dialogs/project-preview-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  invalidateStudioNotifications,
  setNotificationInboxSnapshot,
  useMyNotifications,
  useNotificationArchiveMutation,
  useNotificationLoadMoreMutation,
  useNotificationReadMutation,
} from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

function formatWhen(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function plainPreview(body: string) {
  return body
    .replace(/!\[[^\]]*]\([^)]*\)/g, "")
    .replace(/\[[^\]]*]\([^)]*\)/g, "$1")
    .replace(/[*_`>#-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function projectIdFromHref(href: string | null | undefined): string | null {
  if (!href || !href.includes("/studio/editor")) return null;
  try {
    const url = new URL(href, "https://deckva.local");
    return url.searchParams.get("project");
  } catch {
    const match = href.match(/[?&]project=([^&]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  }
}

function toInboxItem(item: NotificationItem): InboxItem {
  return {
    id: item.id,
    title: item.title,
    body: plainPreview(item.body),
    at: item.createdAt,
    read: item.read,
    actor: { name: "Deckva", system: true },
  };
}

function ReadModal({
  item,
  onClose,
}: {
  item: NotificationItem | null;
  onClose: () => void;
}) {
  const article = item?.article?.trim() || item?.body || "";
  const lead = item?.excerpt?.trim() || "";
  const showLead = Boolean(lead) && lead !== article && !article.startsWith(lead);

  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="flex max-h-[min(100dvh-2rem,880px)] w-[min(720px,calc(100%-1.5rem))] flex-col gap-0 overflow-hidden p-0 sm:max-w-none"
        showCloseButton
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          {item?.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.cover}
              alt=""
              className="aspect-[16/8] w-full object-cover"
            />
          ) : null}
          <article className="px-6 py-6 sm:px-8 sm:py-8">
            <DialogHeader className="gap-2 text-left">
              <DialogTitle className="text-[1.65rem] font-medium leading-tight tracking-tight text-foreground sm:text-[2rem]">
                {item?.title}
              </DialogTitle>
              <DialogDescription className="text-[13px] text-muted-foreground">
                {item ? formatWhen(item.createdAt) : ""}
                {item?.authorName ? ` · ${item.authorName}` : ""}
              </DialogDescription>
            </DialogHeader>
            {showLead ? (
              <p className="mt-5 text-[16px] leading-relaxed text-foreground/80">{lead}</p>
            ) : null}
            {item?.images && item.images.length > 0 ? (
              <div className="mt-6 flex flex-col gap-3">
                {item.images.map((src, index) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={`${item.id}-${index}`} src={src} alt="" className="w-full rounded-md" />
                ))}
              </div>
            ) : null}
            <div className="mt-6">
              <MarkdownBody source={article} />
            </div>
          </article>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function StudioNotifications({
  className,
}: {
  className?: string;
}) {
  const t = useTranslations("studio.notifications");
  const tn = useTranslations("notifications");
  const queryClient = useQueryClient();
  const { status } = useSession();
  const signedIn = status === "authenticated";

  const notifications = useMyNotifications(signedIn);
  const readMutation = useNotificationReadMutation();
  const archiveMutation = useNotificationArchiveMutation();
  const loadMoreMutation = useNotificationLoadMoreMutation();

  const serverItems = notifications.data?.items;
  const nextCursor = notifications.data?.nextCursor ?? null;

  const inboxItems = useMemo(
    () => (serverItems ?? []).map(toInboxItem),
    [serverItems],
  );

  const byId = useMemo(() => {
    const map = new Map((serverItems ?? []).map((item) => [item.id, item]));
    return map;
  }, [serverItems]);

  const [readingItem, setReadingItem] = useState<NotificationItem | null>(null);
  const [previewProjectId, setPreviewProjectId] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    const onChanged = () => {
      void invalidateStudioNotifications(queryClient);
    };
    window.addEventListener("studio:notifications-changed", onChanged);
    return () =>
      window.removeEventListener("studio:notifications-changed", onChanged);
  }, [signedIn, queryClient]);

  const handleOpen = (item: InboxItem) => {
    const source = byId.get(item.id);
    if (!source) return;
    const projectId = projectIdFromHref(source.href);
    if (projectId) {
      setPreviewProjectId(projectId);
      return;
    }
    const href = source.href ?? "";
    if (
      href &&
      !href.startsWith("/studio/news") &&
      (href.startsWith("http") || href.startsWith("/invite"))
    ) {
      window.location.href = href;
      return;
    }
    setReadingItem(source);
  };

  const handleRead = async (ids: string[], read: boolean) => {
    await readMutation.mutateAsync({ ids, read });
  };

  const handleArchive = async (ids: string[]) => {
    await archiveMutation.mutateAsync(ids);
  };

  const handleLoadMore = async (before: InboxItem): Promise<InboxItem[]> => {
    if (!nextCursor) return [];
    const page = await loadMoreMutation.mutateAsync(nextCursor);
    return page.items
      .filter((item) => item.id !== before.id)
      .map(toInboxItem);
  };

  if (!signedIn) return null;

  return (
    <>
      <NotificationInbox
        className={cn(className)}
        value={inboxItems}
        onValueChange={(next) => {
          setNotificationInboxSnapshot(
            queryClient,
            next.map((item) => ({ id: item.id, read: item.read })),
          );
        }}
        onRead={handleRead}
        onArchive={handleArchive}
        onOpen={handleOpen}
        loadMore={nextCursor ? handleLoadMore : undefined}
        align="end"
        label={tn("title")}
        searchPlaceholder={t("search")}
        tabLabels={{ unread: t("unread"), all: t("all") }}
      />
      <ReadModal item={readingItem} onClose={() => setReadingItem(null)} />
      <ProjectPreviewDialog
        projectId={previewProjectId}
        open={Boolean(previewProjectId)}
        onOpenChange={(next) => {
          if (!next) setPreviewProjectId(null);
        }}
      />
    </>
  );
}
