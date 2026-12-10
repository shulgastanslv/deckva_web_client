import type { StateCreator } from "zustand";
import {
  defaultDocument,
  normalizeDocument,
  type DocumentMeta,
  type DocumentPostPack,
  type ProjectPalette,
  type TextStyleDef,
  type TextStyleId,
} from "@/lib/canvas/document";
import type { ChromeTemplate } from "@/lib/canvas/chrome";

export interface DocumentSlice {
  palette: ProjectPalette;
  textStyles: DocumentMeta["textStyles"];
  chrome: ChromeTemplate[];
  postPack?: DocumentPostPack;
  setPalette: (palette: ProjectPalette) => void;
  setTextStyle: (id: TextStyleId, style: TextStyleDef) => void;
  setChrome: (chrome: ChromeTemplate[]) => void;
  setPostPack: (postPack: DocumentPostPack | undefined) => void;
  /** Replaces document settings without marking the project dirty. */
  replaceDocument: (input: unknown) => void;
}

const initial = defaultDocument();

export const createDocumentSlice: StateCreator<DocumentSlice, [], [], DocumentSlice> = (
  set,
  get,
) => ({
  palette: initial.palette,
  textStyles: initial.textStyles,
  chrome: initial.chrome,
  postPack: undefined,

  setPalette: (palette) => set({ palette }),
  setTextStyle: (id, style) =>
    set({ textStyles: { ...get().textStyles, [id]: style } }),
  setChrome: (chrome) => set({ chrome }),
  setPostPack: (postPack) => set({ postPack }),
  replaceDocument: (input) => {
    const doc = normalizeDocument(input);
    set({
      palette: doc.palette,
      textStyles: doc.textStyles,
      chrome: doc.chrome,
      postPack: doc.postPack,
    });
  },
});
