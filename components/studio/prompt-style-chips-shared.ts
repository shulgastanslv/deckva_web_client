import type { ChatCommand } from "@/lib/studio/chat-commands";

export type PromptStyleChipsLabels = {
  tryCommands?: string;
  allStyles: string;
};

export type PromptStyleChipsVariant = "home" | "chat";



export type PromptStyleChipsProps = {
  commands: ChatCommand[];
  activeCommandId?: string | null;
  activeStyleName?: string | null;
  featuredCommandId?: string | null;
  disabled?: boolean;
  isPhone?: boolean;
  variant?: PromptStyleChipsVariant;
  onPick: (command: ChatCommand) => void;
  onOpenStyles: () => void;
  labels: PromptStyleChipsLabels;
  hoverId?: string | null;
  onHoverId?: (id: string | null) => void;
};

export function chipHoverClass(
  commandId: string,
  hoverId: string | null | undefined,
  related: boolean,
) {
  if (!hoverId) return "";
  if (commandId === hoverId || related) return "opacity-100";
  return "opacity-40";
}

export function isCommandActive(
  command: ChatCommand,
  activeCommandId: string | null | undefined,
  activeStyleName: string | null | undefined,
): boolean {
  return (
    (activeCommandId != null && command.id === activeCommandId) ||
    (activeStyleName != null &&
      command.styleName === activeStyleName &&
      !activeCommandId)
  );
}