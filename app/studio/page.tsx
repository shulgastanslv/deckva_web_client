"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { StudioHome } from "@/components/studio/studio-home";
import { StudioHomeSkeleton } from "@/components/studio/studio-home-skeleton";
import { StudioShell } from "@/components/studio/studio-shell";
import { UrlParam, studioEditorPath } from "@/lib/keys";

function StudioHomeRedirects() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const canvas =
      searchParams.get(UrlParam.canvas) ?? searchParams.get(UrlParam.project);
    if (canvas) {
      router.replace(studioEditorPath(canvas));
    }
  }, [router, searchParams]);

  return null;
}

export default function StudioHomePage() {
  return (
    <StudioShell>
      <Suspense fallback={<StudioHomeSkeleton />}>
        <StudioHomeRedirects />
        <StudioHome />
      </Suspense>
    </StudioShell>
  );
}
