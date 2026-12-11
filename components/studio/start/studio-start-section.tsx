"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

import { StudioPrompt } from "@/components/studio/studio-prompt";
import { StudioSkillBadges } from "@/components/studio/start/studio-skill-badges";
import { StudioTopTemplates } from "@/components/studio/start/studio-top-templates";
import {
  studioPageTitleClass,
  studioPromptWidthClass,
} from "@/components/studio/ui/studio-content";
import type { PromptSkillId } from "@/lib/studio/prompt-skills";
import type { StudioPromptSubmit } from "@/lib/studio/generation/types";

const headlineEase = [0.22, 1, 0.36, 1] as const;

export function StudioStartSection({
  topic,
  onBrandKit,
  onConnectors,
  onGenerate,
  generating,
  generateError,
}: {
  topic?: string;
  onBrandKit?: () => void;
  onConnectors?: () => void;
  onGenerate: (input: StudioPromptSubmit) => void | Promise<void>;
  generating?: boolean;
  generateError?: string | null;
}) {
  const t = useTranslations("studio");
  const reduceMotion = useReducedMotion() === true;
  const [skillId, setSkillId] = useState<PromptSkillId | null>(null);
  const [fillSkill, setFillSkill] = useState<{
    id: number;
    skillId: PromptSkillId | null;
  } | null>(null);

  const pickHomeSkill = (next: PromptSkillId | null) => {
    setSkillId(next);
    setFillSkill({ id: Date.now(), skillId: next });
  };

  return (
    <section>
      <div className={studioPromptWidthClass}>
        <motion.h2
          className={`${studioPageTitleClass} mb-5 text-left sm:mb-6 sm:text-center font-bold`}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: headlineEase }}
        >
          {t("homeHeadline")}
        </motion.h2>

        <div data-tour="prompt">
          <StudioPrompt
            initialTopic={topic}
            fillSkill={fillSkill}
            onSkillChange={setSkillId}
            onSubmit={onGenerate}
            busy={generating}
            error={generateError}
          />
        </div>

        <StudioSkillBadges
          skillId={skillId}
          disabled={generating}
          onPickSkill={pickHomeSkill}
        />
      </div>

      <StudioTopTemplates
        onBrandKit={onBrandKit}
        onConnectors={onConnectors}
      />
    </section>
  );
}
