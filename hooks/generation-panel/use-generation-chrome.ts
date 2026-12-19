"use client";

import { useGenerationShallow, useGenerationStore } from "@/store/generation";

export function useGenerationPanelChrome() {
  const {
    awaitingConsent,
    galleryOpen,
    historyOpen,
    historyQuery,
    stylesOpen,
    stylesQuery,
    saveSkillOpen,
    busy,
  } = useGenerationShallow((s) => ({
    awaitingConsent: s.awaitingConsent,
    galleryOpen: s.galleryOpen,
    historyOpen: s.historyOpen,
    historyQuery: s.historyQuery,
    stylesOpen: s.stylesOpen,
    stylesQuery: s.stylesQuery,
    saveSkillOpen: s.saveSkillOpen,
    busy: s.busy,
  }));
  const setAwaitingConsent = useGenerationStore((s) => s.setAwaitingConsent);
  const setGalleryOpen = useGenerationStore((s) => s.setGalleryOpen);
  const setHistoryOpen = useGenerationStore((s) => s.setHistoryOpen);
  const setHistoryQuery = useGenerationStore((s) => s.setHistoryQuery);
  const setStylesOpen = useGenerationStore((s) => s.setStylesOpen);
  const setStylesQuery = useGenerationStore((s) => s.setStylesQuery);
  const setSaveSkillOpen = useGenerationStore((s) => s.setSaveSkillOpen);
  const setBusy = useGenerationStore((s) => s.setBusy);

  return {
    awaitingConsent,
    galleryOpen,
    historyOpen,
    historyQuery,
    stylesOpen,
    stylesQuery,
    saveSkillOpen,
    busy,
    setAwaitingConsent,
    setGalleryOpen,
    setHistoryOpen,
    setHistoryQuery,
    setStylesOpen,
    setStylesQuery,
    setSaveSkillOpen,
    setBusy,
  };
}
