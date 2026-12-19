"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createEmptyCanvas } from "@/actions/canvas";
import { CreateCanvasNameDialog } from "@/components/studio/create-canvas-name-dialog";
import { FeedbackMenu } from "@/components/studio/feedback-menu";
import { Button } from "@/components/ui/button";
import { studioEditorPath } from "@/lib/keys";
import { PlusIcon } from "@/components/icons/plus";

/** Right-side home actions — lives in StudioHeader so nothing drops a row. */
export function StudioHomeHeaderActions() {
  const router = useRouter();
  const t = useTranslations("studio.homeChrome");
  const tErrors = useTranslations("errors");
  const [nameOpen, setNameOpen] = useState(false);
  const [creatingBlank, setCreatingBlank] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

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
      router.push(studioEditorPath(result.id));
    } catch {
      toast.error(tErrors("createCanvas"));
    } finally {
      setCreatingBlank(false);
    }
  };

  return (
    <>
      {/* Desktop only — mobile: feedback → UserNav, add blank → tab More. */}
      <div className="hidden shrink-0 flex-nowrap items-center justify-end gap-2 md:flex">
        <FeedbackMenu
          open={feedbackOpen}
          onOpenChange={setFeedbackOpen}
          trigger={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-9 px-2.5 text-[13px] font-normal text-foreground hover:bg-muted/40 hover:text-foreground sm:px-3"
            >
              {t("sendFeedback")}
            </Button>
          }
        />
        <Button
          type="button"
          size="sm"
          disabled={creatingBlank}
          onClick={() => setNameOpen(true)}
          className="h-9 gap-1.5 bg-primary px-2.5 text-primary-foreground hover:bg-primary/90 sm:px-3"
        >
          {creatingBlank ? t("creatingBlank") : t("addBlank")}
          <PlusIcon className="size-4 stroke-[1.5]" />
        </Button>
      </div>

      <CreateCanvasNameDialog
        open={nameOpen}
        onOpenChange={setNameOpen}
        busy={creatingBlank}
        onConfirm={onConfirmBlank}
      />
    </>
  );
}
