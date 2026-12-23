import type { AgentFormat } from "@/lib/ai/formats";
import {
  ChatCommandKind,
  PersonalStyleKind,
  RunKind,
  type ChatCommandKind as ChatCommandKindT,
  type PersonalStyleKind as PersonalStyleKindT,
  type RunKind as RunKindT,
} from "@/lib/studio/chat-types";

export { ChatCommandKind, RunKind } from "@/lib/studio/chat-types";

export type ChatCommand = {
  id: string;
  kind: ChatCommandKindT;
  /** Display title — filled by i18n at the call site for builtins. */
  title: string;
  description?: string | null;
  /** Slash token without leading `/`. */
  slash: string;
  styleName?: string | null;
  personalId?: string | null;
  promptTemplate?: string | null;
  runKind?: RunKindT;
  favorite?: boolean;
  slidesCount?: number | null;
  brandHandle?: string | null;
};

/** Builtin skills — titles/descriptions come from i18n, not here. */
export const BUILTIN_MEDIA_COMMANDS: Omit<
  ChatCommand,
  "title" | "description"
>[] = [
  {
    id: "cmd-image",
    kind: ChatCommandKind.Image,
    slash: "image",
    runKind: RunKind.Image,
  },
  {
    id: "cmd-video",
    kind: ChatCommandKind.Video,
    slash: "video",
    runKind: RunKind.Video,
  },
  {
    id: "cmd-carousel",
    kind: ChatCommandKind.Carousel,
    slash: "carousel",
    runKind: RunKind.Carousel,
  },
  {
    id: "cmd-presentation",
    kind: ChatCommandKind.Presentation,
    slash: "presentation",
    runKind: RunKind.Presentation,
  },
  {
    id: "cmd-ad",
    kind: ChatCommandKind.Ad,
    slash: "ad",
    runKind: RunKind.Ad,
  },
  {
    id: "cmd-reel",
    kind: ChatCommandKind.Reel,
    slash: "reel",
    runKind: RunKind.Reel,
  },
  {
    id: "cmd-text",
    kind: ChatCommandKind.Text,
    slash: "text",
    runKind: RunKind.Text,
  },
];

export function isSlashMenuOpen(value: string): boolean {
  if (!value.startsWith("/")) return false;
  const after = value.slice(1);
  return !after.includes(" ") && !after.includes("\n");
}

export function slashQuery(value: string): string {
  if (!value.startsWith("/")) return "";
  return value.slice(1).trim().toLowerCase();
}

export function commandMatchesQuery(cmd: ChatCommand, query: string): boolean {
  if (!query) return true;
  const hay = [cmd.title, cmd.description ?? "", cmd.slash, cmd.styleName ?? ""]
    .join(" ")
    .toLowerCase();
  return hay.includes(query);
}

export function applyCommandToPrompt(current: string): string {
  if (isSlashMenuOpen(current) || current.startsWith("/")) return "";
  return current;
}

export function resolveAgentFormat(
  command: ChatCommand | null,
): AgentFormat {
  if (!command) return "auto";
  if (command.runKind) return command.runKind;
  if (
    command.kind === ChatCommandKind.Image ||
    command.kind === ChatCommandKind.Video ||
    command.kind === ChatCommandKind.Presentation ||
    command.kind === ChatCommandKind.Ad ||
    command.kind === ChatCommandKind.Reel ||
    command.kind === ChatCommandKind.Text ||
    command.kind === ChatCommandKind.Carousel
  ) {
    return command.kind;
  }
  if (command.styleName?.startsWith("p_")) return "presentation";
  if (command.styleName?.startsWith("c_")) return "ad";
  return "auto";
}

export function resolveRunKind(command: ChatCommand | null): RunKindT {
  if (!command) return RunKind.Carousel;
  if (command.kind === ChatCommandKind.SkillCreator) return RunKind.Carousel;
  if (
    command.kind === ChatCommandKind.Image ||
    command.kind === ChatCommandKind.Video ||
    command.kind === ChatCommandKind.Presentation ||
    command.kind === ChatCommandKind.Ad ||
    command.kind === ChatCommandKind.Reel ||
    command.kind === ChatCommandKind.Text ||
    command.kind === ChatCommandKind.Carousel
  ) {
    return command.kind;
  }
  if (command.runKind) return command.runKind;
  return RunKind.Carousel;
}

export function isSkillCreatorCommand(command: ChatCommand | null): boolean {
  return command?.kind === ChatCommandKind.SkillCreator;
}

const FORMAT_COMMAND_KINDS = new Set<ChatCommandKindT>([
  ChatCommandKind.Image,
  ChatCommandKind.Video,
  ChatCommandKind.Carousel,
  ChatCommandKind.Presentation,
  ChatCommandKind.Ad,
  ChatCommandKind.Reel,
  ChatCommandKind.Text,
]);

/** Builtin generation format selected as a skill (no catalog style attached). */
export function isBuiltinFormatCommand(
  command: ChatCommand | null,
): boolean {
  if (!command) return false;
  return FORMAT_COMMAND_KINDS.has(command.kind) && !command.styleName;
}

/** Format chips first, then catalog style chips. */
export function mergeSkillChips(
  builtins: ChatCommand[],
  styleChips: ChatCommand[],
): ChatCommand[] {
  return [...builtins, ...styleChips];
}

/** Slash skill for creating a personal style via chat (Lovart Skill Creator). */
export function skillCreatorCommand(title: string, description?: string): ChatCommand {
  return {
    id: "cmd-skill-creator",
    kind: ChatCommandKind.SkillCreator,
    title,
    description: description ?? null,
    slash: "skill-creator",
  };
}

export function personalKindToRun(kind: PersonalStyleKindT): RunKindT {
  if (kind === PersonalStyleKind.Image) return RunKind.Image;
  if (kind === PersonalStyleKind.Video) return RunKind.Video;
  return RunKind.Carousel;
}

type BuiltinCommandCopyKey =
  | "cmdImage"
  | "cmdImageHint"
  | "cmdVideo"
  | "cmdVideoHint"
  | "cmdCarousel"
  | "cmdCarouselHint"
  | "cmdPresentation"
  | "cmdPresentationHint"
  | "cmdAd"
  | "cmdAdHint"
  | "cmdReel"
  | "cmdReelHint"
  | "cmdText"
  | "cmdTextHint";

/** Attach i18n titles to builtin slash commands. */
export function localizeBuiltinCommands(
  t: (key: BuiltinCommandCopyKey) => string,
): ChatCommand[] {
  return BUILTIN_MEDIA_COMMANDS.map((cmd) => {
    if (cmd.kind === ChatCommandKind.Image) {
      return {
        ...cmd,
        title: t("cmdImage"),
        description: t("cmdImageHint"),
      };
    }
    if (cmd.kind === ChatCommandKind.Video) {
      return {
        ...cmd,
        title: t("cmdVideo"),
        description: t("cmdVideoHint"),
      };
    }
    if (cmd.kind === ChatCommandKind.Presentation) {
      return {
        ...cmd,
        title: t("cmdPresentation"),
        description: t("cmdPresentationHint"),
      };
    }
    if (cmd.kind === ChatCommandKind.Ad) {
      return {
        ...cmd,
        title: t("cmdAd"),
        description: t("cmdAdHint"),
      };
    }
    if (cmd.kind === ChatCommandKind.Reel) {
      return {
        ...cmd,
        title: t("cmdReel"),
        description: t("cmdReelHint"),
      };
    }
    if (cmd.kind === ChatCommandKind.Text) {
      return {
        ...cmd,
        title: t("cmdText"),
        description: t("cmdTextHint"),
      };
    }
    return {
      ...cmd,
      title: t("cmdCarousel"),
      description: t("cmdCarouselHint"),
    };
  });
}
