export type EditorPanelMode = "ai" | "props";

const EVENT = "studio:editor-panel";

export function openEditorPanel(mode: EditorPanelMode) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(EVENT, { detail: { mode } satisfies { mode: EditorPanelMode } }),
  );
}

export function onEditorPanel(
  handler: (mode: EditorPanelMode) => void,
): () => void {
  const onEvent = (event: Event) => {
    const detail = (event as CustomEvent<{ mode?: EditorPanelMode }>).detail;
    if (detail?.mode === "ai" || detail?.mode === "props") handler(detail.mode);
  };
  window.addEventListener(EVENT, onEvent);
  return () => window.removeEventListener(EVENT, onEvent);
}
