"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { toggleCommunityLike } from "@/actions/community";
import { LikeButton } from "@/components/ui/like-button";
import { invalidateStudioCommunity } from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

export function CommunityLikeButton({
  projectId,
  liked,
  count,
  className,
  dense = false,
  onChange,
}: {
  projectId: string;
  liked: boolean;
  count: number;
  className?: string;
  dense?: boolean;
  onChange?: (next: { liked: boolean; count: number }) => void;
}) {
  const t = useTranslations("studio.browse");
  const queryClient = useQueryClient();
  const [local, setLocal] = useState({ projectId, liked, count });
  const pending = useRef(false);

  useEffect(() => {
    if (pending.current) return;
    setLocal({ projectId, liked, count });
  }, [projectId, liked, count]);

  const view = local.projectId === projectId ? local : { projectId, liked, count };

  return (
    <LikeButton
      liked={view.liked}
      dense={dense}
      iconCount={dense ? 8 : 12}
      aria-label={view.liked ? t("liked") : t("like")}
      className={cn(
        dense
          ? "bg-transparent tabular-nums hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent"
          : "bg-muted/40 hover:bg-muted/60 dark:bg-muted/40 dark:hover:bg-muted/60",
        className,
      )}
      onClick={(event) => event.stopPropagation()}
      onLikedChange={(next) => {
        const previous = view;
        const optimistic = {
          projectId,
          liked: next,
          count: Math.max(0, previous.count + (next ? 1 : -1)),
        };
        pending.current = true;
        setLocal(optimistic);
        onChange?.(optimistic);
        void toggleCommunityLike(projectId).then((res) => {
          pending.current = false;
          if (!res.success) {
            const revert = { projectId, liked: previous.liked, count: previous.count };
            setLocal(revert);
            onChange?.(revert);
            return;
          }
          const saved = { projectId, liked: res.liked, count: res.likeCount };
          setLocal(saved);
          onChange?.(saved);
          void invalidateStudioCommunity(queryClient);
        });
      }}
    >
      {view.count}
    </LikeButton>
  );
}
