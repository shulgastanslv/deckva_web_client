"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  togglePersonalStyleFavorite,
  type PersonalStyleDto,
} from "@/actions/personal-styles";
import { queryKeys } from "@/lib/keys";
import { defaultSlidesCount, parseAgentFormat } from "@/lib/ai/formats";
import {
  applyCommandToPrompt,
  ChatCommandKind,
  isBuiltinFormatCommand,
  resolveAgentFormat,
  skillCreatorCommand,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import { writeGenerationPrefs } from "@/lib/studio/generation-prefs";
import { extractSkillFacts } from "@/lib/studio/skill-facts";
import { personalStyleToCommand } from "@/lib/studio/personal-style-command";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";

export type GenerationPanelCommandsHost = {
  topic: string;
  personalStyles: PersonalStyleDto[];
  personalCommands: ChatCommand[];
  styleNameRef: MutableRefObject<string | null>;
  formatRef: MutableRefObject<string>;
  slidesCountRef: MutableRefObject<number>;
  sessionBrandRef: MutableRefObject<string | null>;
  tCommands: (key: string) => string;
  setActiveCommand: Dispatch<SetStateAction<ChatCommand | null>>;
  setStyleName: Dispatch<SetStateAction<string | null>>;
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
  const formatRef = host.formatRef;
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
    formatRef.current = resolveAgentFormat(command);
    host.setActiveCommand(command);
    if (command.styleName) {
      // Keep exact catalog id (`s_faq`); never send mood/display labels.
      const nextStyle = command.styleName.trim() || null;
      styleNameRef.current = nextStyle;
      host.setStyleName(nextStyle);
      writeGenerationPrefs({ styleName: nextStyle });
    }
    if (isBuiltinFormatCommand(command)) {
      styleNameRef.current = null;
      host.setStyleName(null);
      writeGenerationPrefs({ styleName: null });
      if (typeof command.slidesCount !== "number") {
        updateSlidesPref(defaultSlidesCount(parseAgentFormat(command.kind)));
      }
    }
    host.setTopic(applyCommandToPrompt(host.topic));
    host.setStylesOpen(false);
    host.setStylesQuery("");
    if (asDefault && command.personalId) {
      writeGenerationPrefs({ defaultSkillId: command.personalId });
    }
    const facts = extractSkillFacts(command.promptTemplate);
    if (typeof command.slidesCount === "number") {
      updateSlidesPref(command.slidesCount);
    } else if (facts.slidesCount != null) {
      updateSlidesPref(facts.slidesCount);
    }
    if (command.personalId) {
      updateBrandPref(command.brandHandle ?? facts.brandHandle);
    }
    if (!command.styleName && facts.styleName) {
      const nextStyle = facts.styleName.trim() || null;
      styleNameRef.current = nextStyle;
      host.setStyleName(nextStyle);
    }
  };

  const applyPanelSkill = (skillId: string | null) => {
    writeGenerationPrefs({ defaultSkillId: skillId });
    if (!skillId) {
      host.setActiveCommand((cmd) => {
        const next = cmd?.kind === ChatCommandKind.Personal ? null : cmd;
        formatRef.current = resolveAgentFormat(next);
        return next;
      });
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
    const command = skillCreatorCommand(
      host.tCommands("skillCreator"),
      host.tCommands("skillCreatorHint"),
    );
    formatRef.current = resolveAgentFormat(command);
    host.setActiveCommand(command);
    host.setTopic(applyCommandToPrompt(host.topic));
  };

  const setDefaultSkillId = (personalId: string | null) => {
    writeGenerationPrefs({ defaultSkillId: personalId });
    if (!personalId) {
      formatRef.current = resolveAgentFormat(null);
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
      host.setActiveCommand((cmd) => {
        const cleared =
          cmd?.kind === ChatCommandKind.Style ||
          cmd?.kind === ChatCommandKind.Personal
            ? null
            : cmd;
        formatRef.current = resolveAgentFormat(cleared);
        return cleared;
      });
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
