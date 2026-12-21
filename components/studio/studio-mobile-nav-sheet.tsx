"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createEmptyCanvas } from "@/actions/canvas";
import { LayoutDashboardIcon as LayoutDashboard } from "@/components/icons/layout-dashboard";
import { SquarePlusIcon as SquarePlus } from "@/components/icons/square-plus";
import { CreateCanvasNameDialog } from "@/components/studio/create-canvas-name-dialog";
import { StudioSidebar } from "@/components/studio/sidebar/studio-sidebar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { studioEditorPath } from "@/lib/keys";

export function StudioMobileNavSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const tn = useTranslations("studio.nav");
  const tChrome = useTranslations("studio.homeChrome");
  const tErrors = useTranslations("errors");
  const router = useRouter();
  const [nameOpen, setNameOpen] = useState(false);
  const [creatingBlank, setCreatingBlank] = useState(false);

  const onConfirmBlank = async (title: string) => {
    if (creatingBlank) return;
    setCreatingBlank(true);
    try {
      const result = await createEmptyCanvas({
        title,
        isPublic: false,
      });
      if (!result.success) {
        toast.error(tErrors("createCanvas"));
        return;
      }
      setNameOpen(false);
      onOpenChange(false);
      router.push(studioEditorPath(result.id));
    } catch {
      toast.error(tErrors("createCanvas"));
    } finally {
      setCreatingBlank(false);
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          showCloseButton
          className="inset-x-0 bottom-0 h-[min(88dvh,100%)] w-full max-w-none rounded-t-3xl rounded-b-none border-x-0 border-b-0 p-0 md:hidden"
        >
          <SheetHeader className="shrink-0 px-4 pt-1 pb-2 text-left">
            <SheetTitle className="text-[15px] font-normal text-foreground">
              {tn("studio")}
            </SheetTitle>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="mb-2 flex flex-col gap-0.5 px-3">
              <button
                type="button"
                disabled={creatingBlank}
                onClick={() => setNameOpen(true)}
                className="flex min-h-12 items-center gap-2.5 rounded-md px-3 text-left text-[15px] font-normal text-foreground hover:bg-muted/50 disabled:opacity-50"
              >
                <SquarePlus className="size-5 shrink-0 stroke-[1.5]" />
                {creatingBlank ? tChrome("creatingBlank") : tChrome("addBlank")}
              </button>
              <Link
                href="/studio/works"
                onClick={() => onOpenChange(false)}
                className="flex min-h-12 items-center gap-2.5 rounded-md px-3 text-[15px] font-normal text-foreground hover:bg-muted/50"
              >
                <LayoutDashboard className="size-5 shrink-0 stroke-[1.5]" />
                {tn("works")}
              </Link>
            </div>
            <StudioSidebar className="min-h-0 w-full bg-transparent pt-1" />
          </div>
        </SheetContent>
      </Sheet>

      <CreateCanvasNameDialog
        open={nameOpen}
        onOpenChange={setNameOpen}
        busy={creatingBlank}
        onConfirm={onConfirmBlank}
      />
    </>
  );
}
