"use client";

import { useEffect, useRef } from "react";

import { useInfinityStore } from "@/store/useInfinityStore";

const DELAY_MS = 2500;

export function useInfinityAutoSave(
  persist: () => Promise<{ success: boolean; error?: string }>,
) {
  const isDirty = useInfinityStore((s) => s.isDirty);
  const isLoading = useInfinityStore((s) => s.isLoading);
  const isGenerating = useInfinityStore((s) => s.isGenerating);
  const isOwner = useInfinityStore((s) => s.isOwner);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isDirty || isLoading || isGenerating || !isOwner) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      void persist();
    }, DELAY_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isDirty, isLoading, isGenerating, isOwner, persist]);
}
