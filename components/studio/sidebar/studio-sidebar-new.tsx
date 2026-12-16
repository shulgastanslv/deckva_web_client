"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createEmptyCanvas } from "@/actions/canvas";
import { AuthModal } from "@/components/auth/auth-modal";
import { Button } from "@/components/ui/button";
import { controlH, controlSize } from "@/components/ui/control";
import { SearchIcon as Search } from "@/components/icons/search";
import { SquarePenIcon as SquarePen } from "@/components/icons/square-pen";
import { messages } from "@/lib/messages";
import { cn } from "@/lib/utils";

export function StudioSidebarNew({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (value: string) => void;
}) {
  const t = useTranslations("studio.create");
  const tc = useTranslations("common");
  const router = useRouter();
  const { status } = useSession();
  const [busy, setBusy] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const createBlankCanvas = () => {
    if (busy) return;
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    void (async () => {
      setBusy(true);
      try {
        const result = await createEmptyCanvas({
          title: tc("untitledCarousel"),
          isPublic: false,
        });
        if (!result.success) {
          toast.error(messages.errors.createCanvas);
          return;
        }
        window.dispatchEvent(new CustomEvent("core:canvases-changed"));
        router.push(`/studio/editor?canvas=${encodeURIComponent(result.id)}`);
      } catch {
        toast.error(messages.errors.createCanvas);
      } finally {
        setBusy(false);
      }
    })();
  };

  return (
    <>
      <div className="flex w-full items-center gap-2 px-2.5 pb-1">
        <label
          className={cn(
            controlH,
            "flex w-0 min-w-0 flex-1 items-center gap-2.5 rounded-md bg-muted/40 px-3",
            "hover:bg-muted/50 focus-within:bg-muted/50",
          )}
        >
          <Search className="size-5 shrink-0 stroke-[1.5] text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={t("searchChats")}
            aria-label={t("searchChats")}
            className="min-w-0 flex-1 bg-transparent text-[14px] font-normal text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>

        <Button
          type="button"
          size="icon"
          variant="secondary"
          className={cn("h-10 w-10 shrink-0 rounded-md")}
          aria-label={t("blankCanvas")}
          disabled={busy}
          data-tour="create"
          onClick={createBlankCanvas}
        >
          <SquarePen className="size-5 stroke-[1.5]" />
        </Button>
      </div>

      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
