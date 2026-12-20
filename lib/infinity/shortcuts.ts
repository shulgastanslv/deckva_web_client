/** Declarative infinity-editor shortcuts (UI + docs). Handlers live in InfinityManager. */

export type InfinityShortcutGroup = "tools" | "canvas" | "editing";

export type InfinityShortcut = {
  id: string;
  group: InfinityShortcutGroup;
  /** Display tokens — platform mod/shift resolved in the menu. */
  keys: Array<"mod" | "shift" | "space" | "middle" | string>;
};

export const INFINITY_SHORTCUT_GROUPS: InfinityShortcutGroup[] = [
  "tools",
  "canvas",
  "editing",
];

export const INFINITY_SHORTCUTS: readonly InfinityShortcut[] = [
  { id: "select", group: "tools", keys: ["V"] },
  { id: "hand", group: "tools", keys: ["H"] },
  { id: "frame", group: "tools", keys: ["F"] },
  { id: "rect", group: "tools", keys: ["R"] },
  { id: "ellipse", group: "tools", keys: ["O"] },
  { id: "line", group: "tools", keys: ["L"] },
  { id: "arrow", group: "tools", keys: ["shift", "L"] },
  { id: "text", group: "tools", keys: ["T"] },
  { id: "pen", group: "tools", keys: ["P"] },

  { id: "panSpace", group: "canvas", keys: ["space"] },
  { id: "panShift", group: "canvas", keys: ["shift"] },
  { id: "panMiddle", group: "canvas", keys: ["middle"] },
  { id: "zoomIn", group: "canvas", keys: ["mod", "+"] },
  { id: "zoomOut", group: "canvas", keys: ["mod", "−"] },
  { id: "zoomToFit", group: "canvas", keys: ["shift", "1"] },

  { id: "undo", group: "editing", keys: ["mod", "Z"] },
  { id: "redo", group: "editing", keys: ["mod", "shift", "Z"] },
  { id: "duplicate", group: "editing", keys: ["mod", "D"] },
  { id: "multiSelect", group: "editing", keys: ["mod", "Click"] },
  { id: "selectAll", group: "editing", keys: ["mod", "A"] },
  { id: "group", group: "editing", keys: ["mod", "G"] },
  { id: "ungroup", group: "editing", keys: ["mod", "shift", "G"] },
  { id: "delete", group: "editing", keys: ["⌫"] },
] as const;

export function shortcutsByGroup(
  group: InfinityShortcutGroup,
): InfinityShortcut[] {
  return INFINITY_SHORTCUTS.filter((item) => item.group === group);
}
