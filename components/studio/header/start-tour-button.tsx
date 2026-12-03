"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { GraduationCapIcon as GraduationCap } from "@/components/icons/graduation-cap";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  armTourForce,
  writeTourStepIndex,
} from "@/lib/studio/tour";

/** Starts (or replays) the studio product tour next to Invite. */
export function StartTourButton() {
  const t = useTranslations("studio.tour");
  const router = useRouter();
  const { status } = useSession();

  if (status !== "authenticated") return null;

  return (
    <Button
      type="button"
      variant="secondary"
      size="default"
      className="rounded-md border-none bg-muted/40 px-3.5 text-[13px] font-medium shadow-none hover:bg-muted/60"
      onClick={() => {
        armTourForce();
        writeTourStepIndex(0);
        router.push("/studio?playNow=1");
      }}
    >
      <GraduationCap className="size-5 stroke-[1.5]" />
      {t("takeTour")}
    </Button>
  );
}
