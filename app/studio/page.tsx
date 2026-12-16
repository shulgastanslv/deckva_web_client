"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { StudioHome } from "@/components/studio/studio-home";

function StudioHomeRedirects() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const canvas =
      searchParams.get("canvas") ?? searchParams.get("project");
    if (canvas) {
      router.replace(`/studio/editor?canvas=${encodeURIComponent(canvas)}`);
    }
  }, [router, searchParams]);

  return <StudioHome />;
}

export default function StudioHomePage() {
  return (
    <Suspense fallback={null}>
      <StudioHomeRedirects />
    </Suspense>
  );
}
