import type { AiStyleInfo } from "@/actions/generate-canvas";
import {
  displayStyleLabel,
  normalizeStyleKey,
} from "@/lib/studio/ai-style-label";
import {
  ChatCommandKind,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import { RunKind } from "@/lib/studio/chat-types";

export function aiStyleToCommand(
  style: AiStyleInfo,
  options: {
    localizeStyle: (name: string, label?: string | null) => string;
    localizeHint: (name: string, fallback: string | null) => string | null;
  },
): ChatCommand {
  return {
    id: `style-${style.name}`,
    kind: ChatCommandKind.Style,
    title: options.localizeStyle(style.name, style.label),
    description: options.localizeHint(style.name, style.description),
    slash: style.name.replace(/^[spcg]_/, ""),
    styleName: style.name,
    runKind: style.name.startsWith("p_")
      ? RunKind.Presentation
      : style.name.startsWith("c_")
        ? RunKind.Ad
        : RunKind.Carousel,
  };
}

export function aiStylesToCommands(
  styles: AiStyleInfo[],
  options: {
    localizeStyle: (name: string, label?: string | null) => string;
    localizeHint: (name: string, fallback: string | null) => string | null;
  },
): ChatCommand[] {
  const seen = new Set<string>();
  const out: ChatCommand[] = [];
  for (const style of styles) {
    if (seen.has(style.name)) continue;
    seen.add(style.name);
    out.push(aiStyleToCommand(style, options));
  }
  return out;
}

export function pickRandomCommands(
  commands: ChatCommand[],
  count: number,
): ChatCommand[] {
  const copy = [...commands];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = a;
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export function styleHintKey(name: string): string {
  return `styleHints.${normalizeStyleKey(name)}`;
}

export function defaultLocalizeStyle(
  name: string,
  label: string | null | undefined,
  translate: (key: string) => string | undefined,
): string {
  return displayStyleLabel(name, { label, translate });
}
