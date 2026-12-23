"use client";

import { useEffect, useMemo, useState } from "react";

import type { ChatSessionDto } from "@/actions/chat";
import type { AiStyleInfo } from "@/actions/generate-canvas";
import { type PersonalStyleDto } from "@/actions/personal-styles";
import {
  formatUsesCatalogStyles,
  type AgentFormat,
} from "@/lib/ai/formats";
import {
  normalizeStyleKey,
  displayStyleLabel,
} from "@/lib/studio/ai-style-label";
import {
  aiStylesToCommands,
  pickRandomCommands,
  skillChipsForFormat,
  styleCommandsForFormat,
} from "@/lib/studio/ai-style-command";
import {
  localizeBuiltinCommands,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import { stripSelectedObjectHint } from "@/lib/infinity/selected-object";
import {
  filterGenerationSessions,
  filterGenerationStyles,
} from "@/lib/studio/generation-panel-helpers";
import { personalStyleToCommand } from "@/lib/studio/personal-style-command";

export function useGenerationPanelDerived({
  sessions,
  activeSessionId,
  historyQuery,
  styles,
  stylesQuery,
  styleName,
  personalStyles,
  format,
  t,
  tCommands,
}: {
  sessions: ChatSessionDto[];
  activeSessionId: string | null;
  historyQuery: string;
  styles: AiStyleInfo[];
  stylesQuery: string;
  styleName: string | null;
  personalStyles: PersonalStyleDto[];
  format: AgentFormat;
  t: {
    (key: string): string;
    has: (key: string) => boolean;
  };
  tCommands: (key: string) => string;
}) {
  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? sessions[0],
    [activeSessionId, sessions],
  );
  const chatTitle =
    stripSelectedObjectHint(activeSession?.title ?? "") || t("title");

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

  const filteredSessions = useMemo(
    () => filterGenerationSessions(sessions, historyQuery, t("title")),
    [sessions, historyQuery, t],
  );

  const filteredStyles = useMemo(
    () =>
      filterGenerationStyles(
        styles,
        stylesQuery,
        localizeStyle,
        localizeStyleHint,
      ),
    [styles, stylesQuery, t],
  );

  const selectedStyle = useMemo(
    () => styles.find((item) => item.name === styleName) ?? null,
    [styles, styleName],
  );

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

  /** Empty chat: format skills first, then a few catalog styles. */
  const formatStyleCommands = useMemo(
    () => styleCommandsForFormat(styleCommands, format),
    [format, styleCommands],
  );
  const [emptyStyleIds, setEmptyStyleIds] = useState<string[] | null>(null);
  useEffect(() => {
    if (formatStyleCommands.length === 0) {
      setEmptyStyleIds([]);
      return;
    }
    setEmptyStyleIds((prev) => {
      if (
        prev &&
        prev.length > 0 &&
        !prev.some((id) => !formatStyleCommands.some((cmd) => cmd.id === id))
      ) {
        return prev;
      }
      return pickRandomCommands(formatStyleCommands, 4).map((cmd) => cmd.id);
    });
  }, [formatStyleCommands]);
  const emptyCommands = useMemo(() => {
    const styles =
      formatStyleCommands.length === 0 || !emptyStyleIds
        ? []
        : emptyStyleIds
            .map((id) => formatStyleCommands.find((cmd) => cmd.id === id))
            .filter((cmd): cmd is ChatCommand => Boolean(cmd));
    return skillChipsForFormat(builtinCommands, styles, format);
  }, [builtinCommands, emptyStyleIds, format, formatStyleCommands]);

  /** Explore slash tab: formats first; catalog styles only for styled formats. */
  const exploreCommands = useMemo(() => {
    if (!formatUsesCatalogStyles(format)) {
      return [...builtinCommands, ...styleCommands];
    }
    return [...builtinCommands, ...formatStyleCommands];
  }, [builtinCommands, format, formatStyleCommands, styleCommands]);

  const favoriteCommands = useMemo(
    () => personalCommands.filter((cmd) => cmd.favorite),
    [personalCommands],
  );

  return {
    activeSession,
    chatTitle,
    localizeStyle,
    localizeStyleHint,
    filteredSessions,
    filteredStyles,
    selectedStyle,
    builtinCommands,
    styleCommands,
    personalCommands,
    emptyCommands,
    exploreCommands,
    favoriteCommands,
  };
}
