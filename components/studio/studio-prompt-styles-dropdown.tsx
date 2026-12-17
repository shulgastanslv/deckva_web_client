"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { listAiStyles, type AiStyleInfo } from "@/actions/generate-canvas";
import {
  listPersonalStyles,
  type PersonalStyleDto,
} from "@/actions/personal-styles";
import { ChatStylesBrowser } from "@/components/infinity/chat-styles-browser";
import {
  normalizeStyleKey,
  titleCaseStyleLabel,
} from "@/lib/studio/ai-style-label";
import {
  ChatCommandKind,
  localizeBuiltinCommands,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import { RunKind } from "@/lib/studio/chat-types";
import { personalStyleToCommand } from "@/lib/studio/personal-style-command";
import { fallbackAiStyles } from "@/lib/studio/ai-style-ids";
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
  const [styles, setStyles] = useState<AiStyleInfo[]>([]);
  const [personalStyles, setPersonalStyles] = useState<PersonalStyleDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void Promise.all([listAiStyles(), listPersonalStyles()])
      .then(([ai, personal]) => {
        if (cancelled) return;
        if (ai.success && ai.styles.length > 0) {
          setStyles(ai.styles);
        } else {
          setStyles(fallbackCatalogStyles());
        }
        if (personal.success) setPersonalStyles(personal.styles);
      })
      .catch(() => {
        if (!cancelled) setStyles(fallbackCatalogStyles());
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const localizeStyle = (name: string) => {
    const key = normalizeStyleKey(name);
    if (t.has(`styleLabels.${key}`)) return t(`styleLabels.${key}`);
    return titleCaseStyleLabel(name);
  };

  const localizeStyleHint = (name: string, fallback: string | null) => {
    const key = normalizeStyleKey(name);
    if (t.has(`styleHints.${key}`)) return t(`styleHints.${key}`);
    return fallback;
  };

  const builtinCommands = useMemo(
    () => localizeBuiltinCommands((key) => tCommands(key)),
    [tCommands],
  );

  const styleCommands = useMemo<ChatCommand[]>(() => {
    const seen = new Set<string>();
    const out: ChatCommand[] = [];
    for (const style of styles) {
      if (seen.has(style.name)) continue;
      seen.add(style.name);
      out.push({
        id: `style-${style.name}`,
        kind: ChatCommandKind.Style,
        title: localizeStyle(style.name),
        description: localizeStyleHint(style.name, style.description),
        slash: style.name.replace(/^s_/, ""),
        styleName: style.name,
        runKind: RunKind.Carousel,
      });
    }
    return out;
  }, [styles, t]);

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
