import { EDGE_TOLERANCE, PLACE_PADDING } from "@/lib/canvas/auto-flow";
import { getCookie, setCookie } from "@/lib/cookies";
import { useCanvasStore } from "@/store/useCanvasStore";

export const EDITOR_PREFS_COOKIE = "deckva.editorPrefs";
export const COOKIES_ACK_COOKIE = "deckva.cookiesAck";

export type EditorPrefs = {
  autoSave: boolean;
  showAllCanvases: boolean;
  showSlideNav: boolean;
  showDotGrid: boolean;
  isGridVisible: boolean;
  gridColumns: number;
  gridRows: number;
  gridMargin: number;
  snapToGrid: boolean;
  autoFlowEnabled: boolean;
  autoFlowEdgeTolerance: number;
  autoFlowPadding: number;
};

const DEFAULTS: EditorPrefs = {
  autoSave: true,
  showAllCanvases: false,
  showSlideNav: true,
  showDotGrid: true,
  isGridVisible: false,
  gridColumns: 4,
  gridRows: 4,
  gridMargin: 64,
  snapToGrid: true,
  autoFlowEnabled: true,
  autoFlowEdgeTolerance: EDGE_TOLERANCE,
  autoFlowPadding: PLACE_PADDING,
};

const LEGACY_LS = {
  autoSave: "swibp.autosave",
  showAllCanvases: "swibp.showAllCanvases",
  showSlideNav: "swibp.showSlideNav",
} as const;

function asBool(value: unknown, fallback: boolean): boolean {
  if (typeof value === "boolean") return value;
  if (value === "1" || value === "true") return true;
  if (value === "0" || value === "false") return false;
  return fallback;
}

function asNum(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function parsePrefs(raw: string | null): Partial<EditorPrefs> | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<EditorPrefs>;
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}

/** Migrate old localStorage flags once, then drop them. */
function readLegacyLocalStorage(): Partial<EditorPrefs> {
  if (typeof window === "undefined") return {};
  const out: Partial<EditorPrefs> = {};
  try {
    const auto = window.localStorage.getItem(LEGACY_LS.autoSave);
    if (auto === "0") out.autoSave = false;
    if (auto === "1") out.autoSave = true;

    const all = window.localStorage.getItem(LEGACY_LS.showAllCanvases);
    if (all === "1") out.showAllCanvases = true;
    if (all === "0") out.showAllCanvases = false;

    const nav = window.localStorage.getItem(LEGACY_LS.showSlideNav);
    if (nav === "0") out.showSlideNav = false;
    if (nav === "1") out.showSlideNav = true;
  } catch {
    // ignore
  }
  return out;
}

function clearLegacyLocalStorage() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEGACY_LS.autoSave);
    window.localStorage.removeItem(LEGACY_LS.showAllCanvases);
    window.localStorage.removeItem(LEGACY_LS.showSlideNav);
  } catch {
    // ignore
  }
}

export function normalizeEditorPrefs(
  partial?: Partial<EditorPrefs> | null,
): EditorPrefs {
  const p = partial ?? {};
  return {
    autoSave: asBool(p.autoSave, DEFAULTS.autoSave),
    showAllCanvases: asBool(p.showAllCanvases, DEFAULTS.showAllCanvases),
    showSlideNav: asBool(p.showSlideNav, DEFAULTS.showSlideNav),
    showDotGrid: asBool(p.showDotGrid, DEFAULTS.showDotGrid),
    isGridVisible: asBool(p.isGridVisible, DEFAULTS.isGridVisible),
    gridColumns: asNum(p.gridColumns, DEFAULTS.gridColumns),
    gridRows: asNum(p.gridRows, DEFAULTS.gridRows),
    gridMargin: asNum(p.gridMargin, DEFAULTS.gridMargin),
    snapToGrid: asBool(p.snapToGrid, DEFAULTS.snapToGrid),
    autoFlowEnabled: asBool(p.autoFlowEnabled, DEFAULTS.autoFlowEnabled),
    autoFlowEdgeTolerance: asNum(
      p.autoFlowEdgeTolerance,
      DEFAULTS.autoFlowEdgeTolerance,
    ),
    autoFlowPadding: asNum(p.autoFlowPadding, DEFAULTS.autoFlowPadding),
  };
}

export function readEditorPrefs(): EditorPrefs {
  const fromCookie = parsePrefs(getCookie(EDITOR_PREFS_COOKIE));
  if (fromCookie) return normalizeEditorPrefs(fromCookie);

  const legacy = readLegacyLocalStorage();
  const prefs = normalizeEditorPrefs(legacy);
  if (Object.keys(legacy).length > 0) {
    writeEditorPrefs(prefs);
    clearLegacyLocalStorage();
  }
  return prefs;
}

export function writeEditorPrefs(prefs: EditorPrefs): void {
  setCookie(EDITOR_PREFS_COOKIE, JSON.stringify(prefs));
}

export function editorPrefsFromStore(
  showDotGrid: boolean,
): EditorPrefs {
  const s = useCanvasStore.getState();
  return normalizeEditorPrefs({
    autoSave: s.autoSave,
    showAllCanvases: s.showAllCanvases,
    showSlideNav: s.showSlideNav,
    showDotGrid,
    isGridVisible: s.isGridVisible,
    gridColumns: s.gridColumns,
    gridRows: s.gridRows,
    gridMargin: s.gridMargin,
    snapToGrid: s.snapToGrid,
    autoFlowEnabled: s.autoFlowEnabled,
    autoFlowEdgeTolerance: s.autoFlowEdgeTolerance,
    autoFlowPadding: s.autoFlowPadding,
  });
}

/** Apply cookie prefs into the canvas store (dot grid stays in React state). */
export function applyEditorPrefsToStore(prefs: EditorPrefs): void {
  const store = useCanvasStore.getState();
  store.setAutoSave(prefs.autoSave);
  store.setShowAllCanvases(prefs.showAllCanvases);
  store.setShowSlideNav(prefs.showSlideNav);
  store.setGridVisible(prefs.isGridVisible);
  store.setGridColumns(prefs.gridColumns);
  store.setGridRows(prefs.gridRows);
  store.setGridMargin(prefs.gridMargin);
  store.setSnapToGrid(prefs.snapToGrid);
  store.setAutoFlowEnabled(prefs.autoFlowEnabled);
  store.setAutoFlowEdgeTolerance(prefs.autoFlowEdgeTolerance);
  store.setAutoFlowPadding(prefs.autoFlowPadding);
}

export function hasAcceptedCookies(): boolean {
  return getCookie(COOKIES_ACK_COOKIE) === "1";
}

export function markCookiesAccepted(): void {
  setCookie(COOKIES_ACK_COOKIE, "1");
}
