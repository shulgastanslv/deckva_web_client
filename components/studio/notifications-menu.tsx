"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  deleteNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/actions/notifications";
import { BellIcon as Bell } from "@/components/icons/bell";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { queryKeys } from "@/lib/keys";
import { cn } from "@/lib/utils";

export function NotificationsMenu({
  className,
  side = "bottom",
  align = "end",
}: {
  className?: string;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
}) {
  const t = useTranslations("notifications");
  const tStudio = useTranslations("studio.notifications");
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const query = useQuery({
    queryKey: queryKeys.user.notifications(),
    enabled: signedIn,
    staleTime: 15_000,
    refetchInterval: 30_000,
    queryFn: async () => {
      const result = await listNotifications();
      if (result.success === false) throw new Error(result.error);
      return result;
    },
  });
  const unread = query.data?.unread ?? 0;
  const items = query.data?.items ?? [];

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.user.notifications() });

  if (!signedIn) return null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className={cn("relative text-muted-foreground", className)}
          aria-label={tStudio("aria")}
        >
          <Bell className="size-5 stroke-[1.5]" />
          {unread > 0 ? (
            <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-foreground" />
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        sideOffset={8}
        collisionPadding={12}
        className="w-[min(92vw,18rem)] p-2"
      >
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <p className="text-[13px] font-normal text-foreground">{t("title")}</p>
          {unread > 0 ? (
            <button
              type="button"
              className="text-[12px] font-normal text-muted-foreground hover:text-foreground"
              onClick={() => {
                void markAllNotificationsRead().then(() => refresh());
              }}
            >
              {tStudio("markAll")}
            </button>
          ) : null}
        </div>
        {items.length === 0 ? (
          <p className="px-2 py-6 text-center text-[13px] font-normal text-muted-foreground">
            {t("emptyMenu")}
          </p>
        ) : (
          <ul className="max-h-80 overflow-y-auto">
            {items.map((item) => (
              <li key={item.id} className="flex items-start gap-0.5">
                <button
                  type="button"
                  className={cn(
                    "flex min-w-0 flex-1 flex-col gap-0.5 rounded-md px-2.5 py-2 text-left hover:bg-muted/50",
                    !item.readAt && "bg-muted/30",
                  )}
                  onClick={() => {
                    void markNotificationRead({ id: item.id }).then(() => refresh());
                    setOpen(false);
                    if (item.href) router.push(item.href);
                  }}
                >
                  <span className="text-[13px] font-normal text-foreground">
                    {item.title}
                  </span>
                  <span className="text-[12px] font-normal text-muted-foreground">
                    {item.body}
                  </span>
                </button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="mt-1 shrink-0 text-muted-foreground"
                  aria-label={tStudio("delete")}
                  onClick={() => {
                    void deleteNotification({ id: item.id }).then(() => refresh());
                  }}
                >
                  <X className="size-3.5 stroke-[1.5]" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
