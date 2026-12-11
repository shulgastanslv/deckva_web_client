"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Legacy route — Brand kit lives under Assets. */
export default function StudioBrandKitRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/studio/assets?tab=brand-kit");
  }, [router]);
  return null;
}
