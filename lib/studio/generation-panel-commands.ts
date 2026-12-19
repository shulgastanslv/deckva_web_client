"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  togglePersonalStyleFavorite,
  type PersonalStyleDto,
} from "@/actions/personal-styles";
import { queryKeys } from "@/lib/keys";
import {
  applyCommandToPrompt,
  ChatCommandKind,
  skillCreatorCommand,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import {
  readGenerationPrefs,
  writeGenerationPrefs,
} from "@/lib/studio/generation-prefs";
import { personalStyleToCommand } from "@/lib/studio/personal-style-command";
import { themesForStyleChip } from "@/lib/studio/style-chip-themes";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";

export type GenerationPanelCommandsHost = {
  topic: string;
  personalStyles: PersonalStyleDto[];
  personalCommands: ChatCommand[];
  styleNameRef: MutableRefObject<string | null>;
  themeIdRef: MutableRefObject<string | null>;
  slidesCountRef: MutableRefObject<number>;
  sessionBrandRef: MutableRefObject<string | null>;
  tCommands: (key: string) => string;
  setActiveCommand: Dispatch<SetStateAction<ChatCommand | null>>;
  setStyleName: Dispatch<SetStateAction<string | null>>;
  setThemeId: Dispatch<SetStateAction<string | null>>;
  setTopic: Dispatch<SetStateAction<string>>;
  setStylesOpen: (open: boolean) => void;
  setStylesQuery: (query: string) => void;
  setSlidesCount: Dispatch<SetStateAction<number>>;
  setSessionBrand: Dispatch<SetStateAction<string | null>>;
  setPersonalStyles: Dispatch<SetStateAction<PersonalStyleDto[]>>;
};

export function useGenerationPanelCommands(host: GenerationPanelCommandsHost) {
  const queryClient = useQueryClient();
  const slidesCountRef = host.slidesCountRef;
  const sessionBrandRef = host.sessionBrandRef;
  const styleNameRef = host.styleNameRef;
  const themeIdRef = host.themeIdRef;
  const updateSlidesPref = (count: number) => {
    slidesCountRef.current = count;
    host.setSlidesCount(count);
    writeGenerationPrefs({ slidesCount: count });
  };

  const updateBrandPref = (handle: string | null) => {
    const next = handle?.trim() ? handle.trim().slice(0, 80) : null;
    sessionBrandRef.current = next;
    host.setSessionBrand(next);
    writeGenerationPrefs({ brandHandle: next });
  };

  const pickCommand = (command: ChatCommand, asDefault = false) => {
    host.setActiveCommand(command);
    if (command.styleName) {
      // Keep exact server id (`s_quiz`); never send mood/display labels.
      const nextStyle = command.styleName.trim() || null;
      styleNameRef.current = nextStyle;
      host.setStyleName(nextStyle);
      const nextThemes = themesForStyleChip(nextStyle);
      const prefs = readGenerationPrefs();
      const keep =
        prefs.themeId && nextThemes.some((theme) => theme.id === prefs.themeId)
          ? prefs.themeId
          : (nextThemes[0]?.id ?? null);
      themeIdRef.current = keep;
      host.setThemeId(keep);
      writeGenerationPrefs({ themeId: keep, styleName: nextStyle });
    }
    if (command.kind === ChatCommandKind.Carousel && !command.styleName) {
      styleNameRef.current = null;
      host.setStyleName(null);
      themeIdRef.current = null;
      host.setThemeId(null);
    }
    host.setTopic(applyCommandToPrompt(host.topic));
    host.setStylesOpen(false);
    host.setStylesQuery("");
    if (asDefault && command.personalId) {
      writeGenerationPrefs({ defaultSkillId: command.personalId });
    }
    if (typeof command.slidesCount === "number") {
      updateSlidesPref(command.slidesCount);
    }
    if (command.personalId) {
      updateBrandPref(command.brandHandle ?? null);
    }
  };

  const applyPanelSkill = (skillId: string | null) => {
    writeGenerationPrefs({ defaultSkillId: skillId });
    if (!skillId) {
      host.setActiveCommand((cmd) =>
        cmd?.kind === ChatCommandKind.Personal ? null : cmd,
      );
      return;
    }
    const found = host.personalStyles.find((row) => row.id === skillId);
    if (!found) return;
    pickCommand(personalStyleToCommand(found), true);
  };

  const toggleFavorite = async (personalId: string) => {
    const result = await togglePersonalStyleFavorite({ id: personalId });
    if (result.success === false) {
      toast.error(result.error);
      return;
    }
    host.setPersonalStyles((prev) =>
      prev.map((row) => (row.id === personalId ? result.style : row)),
    );
    void queryClient.invalidateQueries({
      queryKey: queryKeys.styles.personal(),
    });
  };

  const startSkillCreator = () => {
    host.setActiveCommand(
      skillCreatorCommand(
        host.tCommands("skillCreator"),
        host.tCommands("skillCreatorHint"),
      ),
    );
    host.setTopic(applyCommandToPrompt(host.topic));
  };

  const setDefaultSkillId = (personalId: string | null) => {
    writeGenerationPrefs({ defaultSkillId: personalId });
    if (!personalId) {
      host.setActiveCommand(null);
      return;
    }
    const found = host.personalCommands.find((cmd) => cmd.personalId === personalId);
    if (found) pickCommand(found, true);
  };

  const pickStyle = (next: string | null) => {
    styleNameRef.current = next;
    host.setStyleName(next);
    if (next == null) {
      host.setActiveCommand((cmd) =>
        cmd?.kind === ChatCommandKind.Style ||
        cmd?.kind === ChatCommandKind.Personal
          ? null
          : cmd,
      );
    }
    host.setStylesOpen(false);
    host.setStylesQuery("");
  };

  return {
    updateSlidesPref,
    updateBrandPref,
    pickCommand,
    applyPanelSkill,
    toggleFavorite,
    startSkillCreator,
    setDefaultSkillId,
    pickStyle,
  };
}
