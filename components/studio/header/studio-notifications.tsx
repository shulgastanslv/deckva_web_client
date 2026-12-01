"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  deleteNotification,
  listMyNotifications,
  markNotificationsRead,
  toggleNotificationRead,
  type NotificationItem,
} from "@/actions/admin";
import {
  NotificationInbox,
  type InboxItem,
} from "@/components/notification-inbox";
import { ProjectPreviewDialog } from "@/components/studio/dialogs/project-preview-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  invalidateStudioNotifications,
  markNotificationCacheRead,
  studioKeys,
  useMyNotifications,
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

function MarkdownBody({ source }: { source: string }) {
  return (
    <div className="space-y-3 text-[14px] leading-relaxed text-foreground">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-xl font-semibold tracking-tight">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-lg font-semibold tracking-tight">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-[15px] font-semibold">{children}</h3>
          ),
          p: ({ children }) => <p className="text-muted-foreground">{children}</p>,
          strong: ({ children }) => (
            <strong className="font-semibold text-foreground">{children}</strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          ul: ({ children }) => (
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          a: ({ href, children }) => (
            <a
              href={href}
              className="font-medium text-[#4262ff] underline underline-offset-2"
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel={href?.startsWith("http") ? "noreferrer" : undefined}
            >
              {children}
            </a>
          ),
          code: ({ children }) => (
            <code className="rounded-md bg-muted/60 px-1.5 py-0.5 font-mono text-[12px]">
              {children}
            </code>
          ),
          pre: ({ children }) => (
            <pre className="overflow-x-auto rounded-2xl bg-muted/40 p-3 font-mono text-[12px]">
              {children}
            </pre>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-muted-foreground/30 pl-3 text-muted-foreground">
              {children}
            </blockquote>
          ),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}

function ReadModal({
  item,
  onClose,
}: {
  item: NotificationItem | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="flex max-h-[85vh] w-[min(36rem,calc(100vw-2rem))] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-xl"
        showCloseButton
      >
        <DialogHeader className="gap-1 px-6 pt-6 pb-3 text-left">
          <DialogTitle className="text-xl font-semibold tracking-tight">
            {item?.title}
          </DialogTitle>
          <DialogDescription className="text-[12px] text-muted-foreground">
            {item ? formatWhen(item.createdAt) : ""}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[55vh] flex-1 px-6 pb-6">
          <MarkdownBody source={item?.body || ""} />
        </ScrollArea>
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
  const sourceItems = notifications.data?.items ?? [];
  const nextCursor = notifications.data?.nextCursor ?? null;

  const [readingItem, setReadingItem] = useState<NotificationItem | null>(null);
  const [previewProjectId, setPreviewProjectId] = useState<string | null>(null);
  const [inboxItems, setInboxItems] = useState<InboxItem[]>([]);

  useEffect(() => {
    setInboxItems(sourceItems.map(toInboxItem));
  }, [sourceItems]);

  useEffect(() => {
    if (!signedIn) return;
    const onChanged = () => {
      void invalidateStudioNotifications(queryClient);
    };
    window.addEventListener("studio:notifications-changed", onChanged);
    return () =>
      window.removeEventListener("studio:notifications-changed", onChanged);
  }, [signedIn, queryClient]);

  const byId = useMemo(() => {
    const map = new Map(sourceItems.map((item) => [item.id, item]));
    return map;
  }, [sourceItems]);

  const patchCache = (
    updater: (items: NotificationItem[]) => NotificationItem[],
  ) => {
    queryClient.setQueryData(
      studioKeys.notifications,
      (
        old:
          | {
              items: NotificationItem[];
              unread: number;
              nextCursor?: string | null;
            }
          | undefined,
      ) => {
        if (!old) return old;
        const nextItems = updater(old.items);
        return {
          ...old,
          items: nextItems,
          unread: nextItems.filter((item) => !item.read).length,
          nextCursor: old.nextCursor ?? null,
        };
      },
    );
  };

  const handleOpen = (item: InboxItem) => {
    const source = byId.get(item.id);
    if (!source) return;
    const projectId = projectIdFromHref(source.href);
    if (projectId) {
      setPreviewProjectId(projectId);
      return;
    }
    if (source.href && !source.href.includes("/studio/editor")) {
      window.location.href = source.href;
      return;
    }
    setReadingItem(source);
  };

  const handleRead = async (ids: string[], read: boolean) => {
    patchCache((rows) =>
      rows.map((item) =>
        ids.includes(item.id) ? { ...item, read } : item,
      ),
    );
    if (ids.length > 1 && read) {
      const marked = await markNotificationsRead();
      if (!marked.success) throw new Error("Failed to mark notifications read");
      markNotificationCacheRead(queryClient);
      return;
    }
    await Promise.all(
      ids.map(async (id) => {
        const res = await toggleNotificationRead(id, read);
        if (!res.success) throw new Error("Failed to update notification");
      }),
    );
    await invalidateStudioNotifications(queryClient);
  };

  const handleArchive = async (ids: string[]) => {
    patchCache((rows) => rows.filter((item) => !ids.includes(item.id)));
    await Promise.all(
      ids.map(async (id) => {
        const res = await deleteNotification(id);
        if (!res.success) throw new Error("Failed to delete notification");
      }),
    );
    await invalidateStudioNotifications(queryClient);
  };

  const handleLoadMore = async (before: InboxItem): Promise<InboxItem[]> => {
    if (!nextCursor) return [];
    const page = await listMyNotifications({ cursor: nextCursor });
    if (!page.success) return [];
    queryClient.setQueryData(
      studioKeys.notifications,
      (
        old:
          | {
              items: NotificationItem[];
              unread: number;
              nextCursor?: string | null;
            }
          | undefined,
      ) => {
        const seen = new Set((old?.items ?? []).map((item) => item.id));
        const appended = page.items.filter((item) => !seen.has(item.id));
        return {
          success: true as const,
          items: [...(old?.items ?? []), ...appended],
          unread: page.unread,
          nextCursor: page.nextCursor,
        };
      },
    );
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
        onValueChange={setInboxItems}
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
