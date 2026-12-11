"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { toggleCommunityBookmark } from "@/actions/community";
import { StarIcon as Star } from "@/components/icons/star";
import { Button } from "@/components/ui/button";
import { invalidateStudioCommunity } from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

export function CommunityBookmarkButton({
  projectId,
  bookmarked,
  className,
  onChange,
  onAuthRequired,
}: {
  projectId: string;
  bookmarked: boolean;
  className?: string;
  onChange?: (next: boolean) => void;
  onAuthRequired?: () => void;
}) {
  const t = useTranslations("studio.communityPreview");
  const { status } = useSession();
  const queryClient = useQueryClient();
  const [local, setLocal] = useState(bookmarked);
  const pending = useRef(false);

  useEffect(() => {
    if (pending.current) return;
    setLocal(bookmarked);
  }, [bookmarked, projectId]);

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon"
      aria-label={local ? t("unbookmark") : t("bookmark")}
      aria-pressed={local}
      className={cn(
        local ? "text-amber-500 hover:text-amber-500" : undefined,
        className,
      )}
      onClick={(event) => {
        event.stopPropagation();
        if (pending.current) return;
        if (status !== "authenticated") {
          onAuthRequired?.();
          return;
        }
        const previous = local;
        const next = !previous;
        pending.current = true;
        setLocal(next);
        onChange?.(next);
        void toggleCommunityBookmark(projectId).then((res) => {
          pending.current = false;
          if (!res.success) {
            setLocal(previous);
            onChange?.(previous);
            return;
          }
          setLocal(res.bookmarked);
          onChange?.(res.bookmarked);
          void invalidateStudioCommunity(queryClient);
        });
      }}
    >
      <Star
        className="size-5"
        variant={local ? "solid" : "outline"}
        active={local}
      />
    </Button>
  );
}
