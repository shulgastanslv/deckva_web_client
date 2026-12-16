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
    <div className="relative flex h-full min-h-0 flex-col overflow-y-auto">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-end px-3.5 pt-3 md:px-6 md:pt-4">
        <div className="pointer-events-auto flex items-center gap-2">
          <FeedbackMenu
            open={feedbackOpen}
            onOpenChange={setFeedbackOpen}
            trigger={
              <Button
                type="button"
                variant="ghost"
                className="px-3 text-[13px] font-normal text-foreground hover:bg-transparent hover:text-foreground/70"
              >
                {t("sendFeedback")}
              </Button>
            }
          />
          <Button
            type="button"
            disabled={creatingBlank}
            onClick={() => void onAddBlank()}
            className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 h-9"
          >
            <Plus className="size-5 stroke-[1.5]" />
            {creatingBlank ? t("creatingBlank") : t("addBlank")}
          </Button>
        </div>
      </div>

      <div className="flex min-h-full flex-1 flex-col items-center justify-center px-4 py-10 md:px-8">
        <StudioPromptInput />
      </div>
    </div>
  );
}
