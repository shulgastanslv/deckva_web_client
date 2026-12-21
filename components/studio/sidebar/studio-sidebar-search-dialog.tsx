"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { MessageSquareTextIcon as MessageSquare } from "@/components/icons/message-square-text";
import { XIcon as X } from "@/components/icons/x";
import {
  ResponsiveModal,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
} from "@/components/ui/responsive-modal";
import { studioEditorPath } from "@/lib/keys";
import { localizedCanvasTitle } from "@/lib/studio/canvas-title";
import { useUserCanvases } from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

function canvasEditorPath(id: string) {
  return studioEditorPath(id);
}

export function StudioSidebarSearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("studio.create");
  const tc = useTranslations("common");
  const ts = useTranslations("studio");
  const router = useRouter();
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasesQuery = useUserCanvases(signedIn && open, 50);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const id = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(id);
  }, [open]);

  const untitled = tc("untitledCarousel");
  const filtered = useMemo(() => {
    const rows = canvasesQuery.data ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return rows.slice(0, 12);
    return rows
      .filter((row) =>
        localizedCanvasTitle(row.title, untitled).toLowerCase().includes(q),
      )
      .slice(0, 20);
  }, [canvasesQuery.data, query, untitled]);

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      showCloseButton={false}
      contentClassName="flex max-h-[min(92dvh,32rem)] w-full flex-col gap-0 overflow-hidden p-0 md:max-h-[min(85vh,32rem)] md:max-w-[50rem]"
    >
        <ResponsiveModalHeader className="sr-only">
          <ResponsiveModalTitle>{t("searchChats")}</ResponsiveModalTitle>
        </ResponsiveModalHeader>

        <div className="flex shrink-0 items-center gap-2 px-4 pt-4 pb-3">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="min-w-0 flex-1 bg-transparent text-[16px] font-normal text-foreground outline-none placeholder:text-muted-foreground"
            onKeyDown={(e) => {
              if (e.key === "Enter" && filtered[0]) {
                e.preventDefault();
                onOpenChange(false);
                router.push(canvasEditorPath(filtered[0].id));
              }
            }}
          />
          <button
            type="button"
            aria-label={tc("close")}
            onClick={() => onOpenChange(false)}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
          >
            <X className="size-4 stroke-[1.5]" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          <p className="px-2.5 pb-2 pt-1 text-[12px] font-normal text-muted-foreground">
            {t("recentChats")}
          </p>

          {!signedIn ? (
            <p className="px-2.5 py-3 text-[13px] text-muted-foreground">
              {ts("recentCanvasesSignIn")}
            </p>
          ) : canvasesQuery.isLoading ? (
            <p className="px-2.5 py-3 text-[13px] text-muted-foreground">
              {tc("loading")}
            </p>
          ) : filtered.length === 0 ? (
            <p className="px-2.5 py-3 text-[13px] text-muted-foreground">
              {query.trim()
                ? ts("recentCanvasesNoMatch")
                : ts("recentCanvasesEmpty")}
            </p>
          ) : (
            <ul className="flex flex-col">
              {filtered.map((row) => {
                const title = localizedCanvasTitle(row.title, untitled);
                return (
                  <li key={row.id}>
                    <Link
                      href={canvasEditorPath(row.id)}
                      onClick={() => onOpenChange(false)}
                      className={cn(
                        "flex min-h-11 items-center gap-3 rounded-md px-2.5 py-2.5 text-[14px] font-normal text-foreground transition-colors hover:bg-muted/50",
                      )}
                    >
                      <span className="min-w-0 truncate">{title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
    </ResponsiveModal>
  );
}
