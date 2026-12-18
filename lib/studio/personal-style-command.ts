import type { PersonalStyleDto } from "@/actions/personal-styles";
import {
  type ChatCommand,
  personalKindToRun,
} from "@/lib/studio/chat-commands";
import { ChatCommandKind } from "@/lib/studio/chat-types";

/** Slash-safe alias from a display name. */
export function slashifyLabel(name: string, fallback = "style"): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || fallback
  );
}

export function personalStyleToCommand(
  style: PersonalStyleDto,
): ChatCommand {
  return {
    id: `personal-${style.id}`,
    kind: ChatCommandKind.Personal,
    title: style.name,
    description: style.description,
    slash: style.command?.trim() || slashifyLabel(style.name, style.id.slice(0, 8)),
    personalId: style.id,
    promptTemplate: style.prompt,
    styleName: style.styleName,
    runKind: personalKindToRun(style.kind),
    favorite: style.favorite,
    slidesCount: style.slidesCount,
    brandHandle: style.brandHandle,
  };
}
