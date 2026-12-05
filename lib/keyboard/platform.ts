/** Apple keyboards use ⌘ / ⇧. Windows and Linux use Ctrl / Shift. */
export function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform);
}

export function modKeyLabel(): string {
  return isApplePlatform() ? "⌘" : "Ctrl";
}

export function shiftKeyLabel(): string {
  return isApplePlatform() ? "⇧" : "Shift";
}

/** Join a shortcut the way the current platform writes it. */
export function formatShortcut(
  ...parts: Array<"mod" | "shift" | "alt" | string>
): string {
  const apple = isApplePlatform();
  const order = ["mod", "shift", "alt"] as const;
  const modifiers = order.filter((name) => parts.includes(name));
  const keys = parts.filter(
    (part) => part !== "mod" && part !== "shift" && part !== "alt",
  );
  const tokens = [...modifiers, ...keys].map((part) => {
    if (part === "mod") return apple ? "⌘" : "Ctrl";
    if (part === "shift") return apple ? "⇧" : "Shift";
    if (part === "alt") return apple ? "⌥" : "Alt";
    return part;
  });
  return apple ? tokens.join("") : tokens.join("+");
}
