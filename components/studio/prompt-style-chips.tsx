"use client";

import { ChatStyleChips } from "./prompt-style-chips-chat";
import { HomeStyleChips } from "./prompt-style-chips-home";
import type { PromptStyleChipsProps } from "./prompt-style-chips-shared";

export type {
  PromptStyleChipsLabels,
  PromptStyleChipsProps,
  PromptStyleChipsVariant,
} from "./prompt-style-chips-shared";

export function PromptStyleChips(props: PromptStyleChipsProps) {
  if (props.variant === "home") {
    return <HomeStyleChips {...props} />;
  }
  return <ChatStyleChips {...props} />;
}