"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { useGenerationPanel } from "@/hooks/use-generation-panel";

export type GenerationPanelValue = ReturnType<typeof useGenerationPanel>;

const GenerationPanelContext = createContext<GenerationPanelValue | null>(null);

export function GenerationPanelProvider({
  value,
  children,
}: {
  value: GenerationPanelValue;
  children: ReactNode;
}) {
  return (
    <GenerationPanelContext.Provider value={value}>
      {children}
    </GenerationPanelContext.Provider>
  );
}

export function useGenerationPanelContext(): GenerationPanelValue {
  const value = useContext(GenerationPanelContext);
  if (!value) {
    throw new Error("GenerationPanelProvider is required");
  }
  return value;
}
