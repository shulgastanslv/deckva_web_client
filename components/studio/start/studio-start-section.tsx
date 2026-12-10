"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";

import { StudioCreateMenu } from "@/components/studio/create/studio-create-menu";
import { StudioPrompt } from "@/components/studio/studio-prompt";
import { StudioTemplateSuggest } from "@/components/studio/start/studio-template-suggest";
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

/** Last key in `studio.greetingExtra`. Index 0 stays the time-of-day line. */
const GREETING_EXTRA_LAST = 37;

/** Hero art width in px. Change this to resize the start image. */
const START_HERO_WIDTH = 340;

const greetingEase = [0.22, 1, 0.36, 1] as const;

type GreetingPeriod = "morning" | "hello" | "evening";

function greetingPeriod(hour: number): GreetingPeriod {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 17 && hour < 22) return "evening";
  return "hello";
}

function firstNameFrom(name?: string | null) {
  const trimmed = name?.trim();
  if (!trimmed) return null;
  return trimmed.split(/\s+/)[0] ?? null;
}

export function StudioStartSection({
  name,
  topic,
  onTemplates,
  onBrandKit,
  onConnectors,
  onImportJson,
  onGenerate,
  onStarter,
  generating,
  generateError,
}: {
  name?: string | null;
  topic?: string;
  onBlank?: () => void;
  onTemplates: () => void;
  onBrandKit?: () => void;
  onConnectors?: () => void;
  onImportJson?: (file: File) => void | Promise<void>;
  onGenerate: (input: StudioPromptSubmit) => void | Promise<void>;
  onStarter?: (topic: string, starterId: string) => void | Promise<void>;
  generating?: boolean;
  generateError?: string | null;
  focusMode?: boolean;
}) {
  const t = useTranslations("studio");
  const { data: session } = useSession();
  const reduceMotion = useReducedMotion();
  const [period, setPeriod] = useState<GreetingPeriod>("hello");
  const [extraIndex, setExtraIndex] = useState(0);
  const [greetingReady, setGreetingReady] = useState(false);
  const locale = useLocale();
  const [starters, setStarters] = useState<StarterTopic[]>([]);

  const displayName = firstNameFrom(
    name ?? session?.user?.name ?? null,
  );

  useEffect(() => {
    setPeriod(greetingPeriod(new Date().getHours()));
    setExtraIndex(Math.floor(Math.random() * (GREETING_EXTRA_LAST + 1)));
    setGreetingReady(true);
  }, []);

  useEffect(() => {
    const count = 3 + Math.floor(Math.random() * 3);
    setStarters(pickStarterPrompts(count));
  }, []);

  const timeGreeting = displayName
    ? period === "morning"
      ? t("greetingMorningNamed", { name: displayName })
      : period === "evening"
        ? t("greetingEveningNamed", { name: displayName })
        : t("greetingHelloNamed", { name: displayName })
    : period === "morning"
      ? t("greetingMorning")
      : period === "evening"
        ? t("greetingEvening")
        : t("greetingHello");

  const greeting =
    displayName && extraIndex > 0
      ? t(`greetingExtra.${extraIndex}`, { name: displayName })
      : timeGreeting;

  return (
    <section>
      <div className="mb-5 flex items-center justify-between gap-4 sm:mb-6">
        <motion.div
          className="min-w-0"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={
            greetingReady
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: reduceMotion ? 0 : 8 }
          }
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: greetingEase }}
        >
          <h2 className="text-[1.65rem] font-medium leading-tight tracking-tight text-foreground sm:text-[1.85rem]">
            {greeting}
          </h2>
          <motion.p
            className="mt-2 text-[15px] leading-snug text-foreground/60"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={
              greetingReady
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: reduceMotion ? 0 : 6 }
            }
            transition={{
              duration: reduceMotion ? 0 : 0.45,
              ease: greetingEase,
              delay: greetingReady && !reduceMotion ? 0.08 : 0,
            }}
          >
            {t("activationSub")}
          </motion.p>
        </motion.div>
        <span
          data-tour="create"
          className="hidden shrink-0 self-start sm:inline-flex sm:self-center"
        >
          <StudioCreateMenu
            onTemplates={onTemplates}
            onBrandKit={onBrandKit}
            onConnectors={onConnectors}
            onImportJson={onImportJson}
            label={t("otherWays")}
            align="end"
            triggerClassName="shrink-0 gap-1.5 bg-muted/25 px-2.5 text-[13px] font-normal text-muted-foreground hover:bg-muted/50 hover:text-foreground data-[state=open]:bg-muted/50 data-[state=open]:text-foreground sm:px-3"
          />
        </span>
      </div>

      <div data-tour="prompt">
        <StudioPrompt
          initialTopic={topic}
          onSubmit={onGenerate}
          busy={generating}
          error={generateError}
        />
      </div>

      {onStarter && starters.length > 0 ? (
        <div
          data-tour="starters"
          className="mt-3 flex flex-wrap items-center gap-2"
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
          {starters.map((starter) => {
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
                <TooltipContent side="bottom" sideOffset={6} className="max-w-72 text-left">
                  {copy.topic}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      ) : null}

      <StudioTemplateSuggest />
    </section>
  );
}
