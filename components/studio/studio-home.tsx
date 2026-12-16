"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";

import { useStudioCreate } from "@/components/studio/lib/use-studio-create";
import { StudioHomeSkeleton } from "@/components/studio/start/studio-home-skeleton";
import { StudioStartSection } from "@/components/studio/start/studio-start-section";
import {
  StudioContent,
  StudioContentBody,
  studioPageBodyClass,
} from "@/components/studio/ui/studio-content";
import { cn } from "@/lib/utils";

export function StudioHome() {
  const searchParams = useSearchParams();
  const topic = searchParams.get("topic")?.trim() ?? "";
  const { status } = useSession();
  const authPending = status === "loading";
  const create = useStudioCreate();

  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => setHasMounted(true), []);

  useEffect(() => {
    if (!topic) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("topic");
    url.searchParams.delete("generate");
    window.history.replaceState(
      null,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, [topic]);

  const bootLoading = !hasMounted || authPending;

  return (
    <StudioContent>
      <StudioContentBody className={cn(studioPageBodyClass, "pt-8 sm:pt-24")}>
        {bootLoading ? (
          <StudioHomeSkeleton />
        ) : (
          <div data-no-marquee>
            <StudioStartSection
              topic={topic}
              onGenerate={create.generateFromPrompt}
              generating={create.generating}
              generateError={create.generateError}
            />
          </div>
        )}
      </StudioContentBody>
    </StudioContent>
  );
}
