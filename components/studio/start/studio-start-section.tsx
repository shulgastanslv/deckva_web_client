"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRightIcon as ArrowUpRight } from "@/components/icons/arrow-up-right";
import { DiceIcon as Dice } from "@/components/icons/dice";

import { StudioCreateMenu } from "@/components/studio/create/studio-create-menu";
import { useStudioCreate } from "@/components/studio/lib/use-studio-create";
import { StudioPrompt } from "@/components/studio/studio-prompt";
import { StudioTemplateSuggest } from "@/components/studio/start/studio-template-suggest";
import {
  studioPageTitleClass,
  studioPromptWidthClass,
} from "@/components/studio/ui/studio-content";
import { controlSize } from "@/components/ui/control";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  pickStarterPrompts,
  starterText,
  type StarterTopic,
} from "@/lib/studio/starter-topics";
import type { StudioPromptSubmit } from "@/lib/studio/generation/types";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const headlineEase = [0.22, 1, 0.36, 1] as const;

export function StudioStartSection({
  topic,
  onBrandKit,
  onConnectors,
  onGenerate,
  onStarter,
  generating,
  generateError,
}: {
  topic?: string;
  onBrandKit?: () => void;
  onConnectors?: () => void;
  onGenerate: (input: StudioPromptSubmit) => void | Promise<void>;
  onStarter?: (topic: string, starterId: string) => void | Promise<void>;
  generating?: boolean;
  generateError?: string | null;
}) {
  const t = useTranslations("studio");
  const create = useStudioCreate();
  const reduceMotion = useReducedMotion() === true;
  const locale = useLocale();
  const [quickStarters, setQuickStarters] = useState<StarterTopic[]>([]);
  const [samplePrompts, setSamplePrompts] = useState<StarterTopic[]>([]);
  const [diceRoll, setDiceRoll] = useState(0);
  const [fillTopic, setFillTopic] = useState<{ id: number; text: string } | null>(
    null,
  );

  const drawPrompts = () => {
    const picked = pickStarterPrompts(8);
    setQuickStarters(picked.slice(0, 4));
    setSamplePrompts(picked.slice(4, 8));
  };

  const reshufflePrompts = () => {
    drawPrompts();
    setDiceRoll((n) => n + 1);
    trackEvent("studio_sample_prompt", { action: "reshuffle" });
  };

  useEffect(() => {
    drawPrompts();
  }, []);

  return (
    <section>
      <div className="relative">
        <span
          data-tour="create"
          className="absolute right-0 top-0 z-10 hidden sm:inline-flex"
        >
          <StudioCreateMenu
            onBlank={create.openBlank}
            onFigmaImport={create.openFigmaImport}
            onJsonImport={create.openJsonImport}
            onTemplates={create.openCommunity}
            onBrandKit={onBrandKit}
            onConnectors={onConnectors}
            label={t("otherWays")}
            align="end"
            triggerClassName="shrink-0 gap-1.5 bg-muted/25 px-2.5 text-[13px] font-normal text-muted-foreground hover:bg-muted/50 hover:text-foreground data-[state=open]:bg-muted/50 data-[state=open]:text-foreground sm:px-3"
          />
        </span>

        <div className={studioPromptWidthClass}>
          <motion.h2
            className={`${studioPageTitleClass} mb-5 text-left sm:mb-6 sm:px-24 sm:text-center font-bold`}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.45, ease: headlineEase }}
          >
            {t("homeHeadline")}
          </motion.h2>

          <div data-tour="prompt">
            <StudioPrompt
              initialTopic={topic}
              fillTopic={fillTopic}
              onSubmit={onGenerate}
              busy={generating}
              error={generateError}
            />
          </div>

          {samplePrompts.length > 0 ? (
            <div data-tour="sample-prompts" className="mt-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-[12px] font-normal text-muted-foreground">
                  {t("samplePrompts")}
                </p>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label={t("reshufflePrompts")}
                      disabled={generating}
                      onClick={reshufflePrompts}
                      className={cn(
                        controlSize,
                        "inline-flex items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground disabled:opacity-50",
                      )}
                    >
                      <motion.span
                        className="inline-flex origin-center will-change-transform"
                        animate={
                          reduceMotion
                            ? { rotate: 0, scale: 1 }
                            : {
                                rotate: diceRoll * 360,
                                scale: diceRoll === 0 ? 1 : [1, 1.18, 1],
                              }
                        }
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : {
                                rotate: {
                                  type: "spring",
                                  stiffness: 220,
                                  damping: 14,
                                  mass: 0.75,
                                },
                                scale: { duration: 0.42, ease: headlineEase },
                              }
                        }
                      >
                        <Dice className="size-5 stroke-[1.5]" />
                      </motion.span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" sideOffset={6}>
                    {t("reshufflePrompts")}
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-3.5 md:grid-cols-4">
                {samplePrompts.map((starter) => {
                  const copy = starterText(starter, locale);
                  return (
                    <Tooltip key={starter.id}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          disabled={generating}
                          onClick={() => {
                            trackEvent("studio_sample_prompt", {
                              id: starter.id,
                            });
                            setFillTopic({
                              id: Date.now(),
                              text: copy.topic,
                            });
                          }}
                          className="group relative flex min-h-[5.75rem] flex-col rounded-md bg-muted/40 p-3.5 pb-8 text-left transition-colors hover:bg-muted/60 disabled:opacity-60"
                        >
                          <span className="line-clamp-2 text-[13px] font-normal leading-snug text-foreground">
                            {copy.topic}
                          </span>
                          <ArrowUpRight className="absolute right-3 bottom-3 size-3.5 stroke-[1.5] text-muted-foreground transition-colors group-hover:text-foreground" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        sideOffset={6}
                        className="max-w-72 text-left"
                      >
                        {copy.topic}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          ) : null}

          {onStarter && quickStarters.length > 0 ? (
            <div
              data-tour="starters"
              className="mt-4 flex flex-wrap items-center justify-start gap-2 sm:justify-center"
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="cursor-default text-[12px] text-muted-foreground">
                    {t("tryStarter")}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="bottom" sideOffset={6} className="max-w-64">
                  {t("tryStarterHint")}
                </TooltipContent>
              </Tooltip>
              {quickStarters.map((starter) => {
                const copy = starterText(starter, locale);
                return (
                  <Tooltip key={starter.id}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        disabled={generating}
                        onClick={() => {
                          trackEvent("studio_starter_chip", { id: starter.id });
                          void onStarter(copy.topic, starter.id);
                        }}
                        className="inline-flex h-8 max-w-[220px] items-center rounded-md bg-muted/40 px-3 text-[12px] font-normal text-foreground transition-colors hover:bg-muted/60 disabled:opacity-60"
                      >
                        <span className="truncate">{copy.label}</span>
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="bottom"
                      sideOffset={6}
                      className="max-w-72 text-left"
                    >
                      {copy.topic}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>

      <StudioTemplateSuggest />
    </section>
  );
}
