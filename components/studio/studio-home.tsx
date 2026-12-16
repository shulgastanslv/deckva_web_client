"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { CreateEmptyCanvasDialog } from "@/components/studio/create-empty-canvas-dialog";
import { Button } from "@/components/ui/button";
import { PlusIcon as Plus } from "@/components/icons/plus";

export function StudioHome() {
  const t = useTranslations("studio.create");
  const [open, setOpen] = useState(false);

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center gap-4 px-4">
      <Button type="button" onClick={() => setOpen(true)}>
        <Plus className="size-5 stroke-[1.5]" />
        {t("blankCanvas")}
      </Button>
      <CreateEmptyCanvasDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
