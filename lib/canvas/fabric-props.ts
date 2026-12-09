import { FabricObject, FabricText } from "fabric";

/**
 * Fabric's default `_fontSizeMult: 1.13` adds ~13% air above/below glyphs.
 * Match Figma/Miro-style tight text bounds.
 */
FabricText.ownDefaults = {
  ...FabricText.ownDefaults,
  _fontSizeMult: 1,
};

/** Extra fields Fabric must keep in `toJSON` / `loadFromJSON`. */
const EXTRA = [
  "swibpRole",
  "swibpNumberStyle",
  "swibpStyle",
  "swibpSlot",
  "swibpFrameKind",
  "swibpIcon",
  "swibpMask",
  "swibpName",
  "swibpId",
  "swibpLocked",
  "swibpCode",
  "swibpCodeLang",
  "swibpCodeTheme",
  "swibpCodePadding",
  "swibpCodeRadius",
  "swibpCodeFontSize",
  "swibpCodeChrome",
  "swibpCodeLineNumbers",
  "swibpCodeFilename",
  "swibpCodeDarkMode",
  "swibpCodeBackground",
  "swibpCodeTransparent",
  "swibpBaseScaleX",
  "swibpBaseScaleY",
  /** Pre-crop bitmap; Reset crop restores this into the nested frame. */
  "swibpOriginalSrc",
  /** Nested frame size (CSS px) captured before the first dialog crop. */
  "swibpNestW",
  "swibpNestH",
  /** Figma-like text resize: auto-width | auto-height | fixed */
  "swibpTextResize",
  /** Legacy: true ≈ auto-width. Prefer swibpTextResize. */
  "swibpFitWidth",
  /** Stable CORA object binding id from deckva_ai assemble. */
  "coraObjectId",
  /** Slide look overlay: vignette | grain */
  "swibpEffect",
  /** 0–1 intensity for swibpEffect overlays. */
  "swibpEffectAmount",
  /** Blur amount (0–40) on slide backgroundImage. */
  "swibpBgBlur",
];

for (const key of EXTRA) {
  if (!FabricObject.customProperties.includes(key)) {
    FabricObject.customProperties.push(key);
  }
}
