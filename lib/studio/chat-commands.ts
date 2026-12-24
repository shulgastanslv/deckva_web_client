import type { AgentFormat } from "@/lib/ai/formats";
import { RunKind } from "@/lib/studio/chat-types";

export { ChatCommandKind, RunKind } from "@/lib/studio/chat-types";

export type ChatCommand = {
  id: string;
  kind: RunKind;
  title: string;
  description?: string | null;
  slash: RunKind;
};

const commandCopy = {
  image: "cmdImage",
  video: "cmdVideo",
  carousel: "cmdCarousel",
  presentation: "cmdPresentation",
  ad: "cmdAd",
  reel: "cmdReel",
  text: "cmdText",
} as const satisfies Record<RunKind, string>;

type CommandTitle = (typeof commandCopy)[RunKind];
type BuiltinCommandCopyKey = CommandTitle | `${CommandTitle}Hint`;

export const BUILTIN_MEDIA_COMMANDS = (Object.keys(commandCopy) as RunKind[]).map(
  (kind) => ({ id: `cmd-${kind}`, kind, slash: kind }),
);

export function localizeBuiltinCommands(
  t: (key: BuiltinCommandCopyKey) => string,
): ChatCommand[] {
  return BUILTIN_MEDIA_COMMANDS.map((command) => {
    const key = commandCopy[command.kind];
    return { ...command, title: t(key), description: t(`${key}Hint`) };
  });
}

export function isSlashMenuOpen(value: string): boolean {
  return /^\/\S*$/.test(value);
}

export function slashQuery(value: string): string {
  return value.startsWith("/") ? value.slice(1).trim().toLowerCase() : "";
}

export function commandMatchesQuery(command: ChatCommand, query: string): boolean {
  return [command.title, command.description, command.slash]
    .join(" ")
    .toLowerCase()
    .includes(query);
}

export function applyCommandToPrompt(current: string): string {
  return current.startsWith("/") ? "" : current;
}

export function resolveAgentFormat(command: ChatCommand | null): AgentFormat {
  return command?.kind ?? "auto";
}

export function resolveRunKind(command: ChatCommand | null): RunKind {
  return command?.kind ?? RunKind.Carousel;
}
