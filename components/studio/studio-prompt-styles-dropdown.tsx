"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { type AiStyleInfo } from "@/actions/generate-canvas";
import { type PersonalStyleDto } from "@/actions/personal-styles";
import {
  useAiStylesQuery,
  usePersonalStylesQuery,
} from "@/lib/studio/query-hooks";
import { ChatStylesBrowser } from "@/components/infinity/chat-styles-browser";
import {
  displayStyleLabel,
  normalizeStyleKey,
} from "@/lib/studio/ai-style-label";
import {
  localizeBuiltinCommands,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import { personalStyleToCommand } from "@/lib/studio/personal-style-command";
import { fallbackAiStyles } from "@/lib/studio/ai-style-ids";
import { aiStylesToCommands } from "@/lib/studio/ai-style-command";
import { cn } from "@/lib/utils";

function fallbackCatalogStyles(): AiStyleInfo[] {
  return fallbackAiStyles();
}

/** Lovart-like Skills / styles submenu for the studio home “+” menu. */
export function StudioPromptStylesDropdown({
  activeCommandId,
  activeStyleName,
  onPick,
  onCreate,
  className,
}: {
  activeCommandId?: string | null;
  activeStyleName?: string | null;
  onPick: (command: ChatCommand) => void;
  onCreate: () => void;
  className?: string;
}) {
  const t = useTranslations("infinity.generate");
  const tCommands = useTranslations("infinity.generate.commands");
  const [query, setQuery] = useState("");
  const aiStylesQuery = useAiStylesQuery();
  const personalStylesQuery = usePersonalStylesQuery();
  const styles: AiStyleInfo[] =
    aiStylesQuery.data && aiStylesQuery.data.length > 0
      ? aiStylesQuery.data
      : fallbackCatalogStyles();
  const personalStyles: PersonalStyleDto[] = personalStylesQuery.data ?? [];
  const loading = aiStylesQuery.isLoading || personalStylesQuery.isLoading;

  const localizeStyle = (name: string, label?: string | null) =>
    displayStyleLabel(name, {
      label,
      translate: (key) => (t.has(key) ? t(key) : undefined),
    });

  const localizeStyleHint = (name: string, fallback: string | null) => {
    const key = normalizeStyleKey(name);
    if (t.has(`styleHints.${key}`)) return t(`styleHints.${key}`);
    return fallback;
  };

  const builtinCommands = useMemo(
    () => localizeBuiltinCommands((key) => tCommands(key)),
    [tCommands],
  );

  const styleCommands = useMemo<ChatCommand[]>(
    () =>
      aiStylesToCommands(styles, {
        localizeStyle,
        localizeHint: localizeStyleHint,
      }),
    // localize helpers close over `t`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [styles, t],
  );

  const personalCommands = useMemo(
    () => personalStyles.map(personalStyleToCommand),
    [personalStyles],
  );

  const exploreCommands = useMemo(
    () => [...builtinCommands, ...styleCommands],
    [builtinCommands, styleCommands],
  );

  const favoriteCommands = useMemo(
    () => personalCommands.filter((cmd) => cmd.favorite),
    [personalCommands],
  );

  return (
    <div
      className={cn("w-[min(100vw-2rem,18rem)]", className)}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {loading && styles.length === 0 ? (
        <p className="px-3 py-8 text-center text-[12px] text-muted-foreground">
          …
        </p>
      ) : (
        <ChatStylesBrowser
          explore={exploreCommands}
          favorites={favoriteCommands}
          personal={personalCommands}
          query={query}
          onQueryChange={setQuery}
          showSearch={false}
          showStar
          activeCommandId={activeCommandId}
          activeStyleName={activeStyleName}
          onSelect={onPick}
          onCreate={onCreate}
        />
      )}
    </div>
  );
}

/** @deprecated Prefer StudioPromptStylesDropdown */
export const StudioPromptSkillsMenu = StudioPromptStylesDropdown;
