"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createEmptyCanvas } from "@/actions/canvas";
import { FeedbackMenu } from "@/components/studio/feedback-menu";
import { StudioPromptInput } from "@/components/studio/studio-prompt-input";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { Button } from "@/components/ui/button";

export function StudioHome() {
  const router = useRouter();
  const t = useTranslations("studio.homeChrome");
  const tCreate = useTranslations("studio.create");
  const tErrors = useTranslations("errors");
  const [creatingBlank, setCreatingBlank] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const onAddBlank = async () => {
    if (creatingBlank) return;
    setCreatingBlank(true);
    try {
      const result = await createEmptyCanvas({
        title: tCreate("untitledCarousel"),
        isPublic: false,
      });
      if (!result.success) {
        toast.error(tErrors("createCanvas"));
        return;
      }
      router.push(`/studio/editor?canvas=${encodeURIComponent(result.id)}`);
    } catch {
      toast.error(tErrors("createCanvas"));
    } finally {
      setCreatingBlank(false);
    }
  };

  return (
    <div className="relative flex h-full min-h-0 min-w-0 flex-col overflow-x-hidden overflow-y-auto">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden justify-end px-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:flex md:px-6 md:pt-4">
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-end gap-2">
          <FeedbackMenu
            open={feedbackOpen}
            onOpenChange={setFeedbackOpen}
            trigger={
              <Button
                type="button"
                variant="ghost"
                className="px-2.5 text-[13px] font-normal text-foreground hover:bg-transparent hover:text-foreground/70 sm:px-3"
              >
                {t("sendFeedback")}
              </Button>
            }
          />
          <Button
            type="button"
            disabled={creatingBlank}
            onClick={() => void onAddBlank()}
            className="h-9 gap-1.5 bg-primary px-2.5 text-primary-foreground hover:bg-primary/90 sm:px-3"
          >
            <Plus className="size-5 stroke-[1.5]" />
            <span className="max-sm:sr-only">
              {creatingBlank ? t("creatingBlank") : t("addBlank")}
            </span>
          </Button>
        </div>
      </div>

      <div className="flex min-h-full min-w-0 w-full flex-1 flex-col items-center justify-center px-3 py-14 sm:px-4 sm:py-10 md:px-8">
        <StudioPromptInput />
      </div>
    </div>
  );
}
