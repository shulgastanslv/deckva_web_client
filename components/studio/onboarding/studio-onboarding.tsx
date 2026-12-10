"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeftIcon as ArrowLeft } from "@/components/icons/arrow-left";
import { BotIcon as Bot } from "@/components/icons/bot";
import { CalendarIcon as Calendar } from "@/components/icons/calendar";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { NewspaperIcon as Newspaper } from "@/components/icons/newspaper";
import { PodcastIcon as Podcast } from "@/components/icons/podcast";
import { SearchIcon as Search } from "@/components/icons/search";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { UsersRoundIcon as UsersRound } from "@/components/icons/users-round";
import { XIcon as X } from "@/components/icons/x";

import {
  completeOnboarding,
  getOnboardingState,
} from "@/actions/onboarding";
import { Button } from "@/components/ui/button";
import {
  ONBOARDING_ORG_SIZES,
  ONBOARDING_SOURCES,
  ONBOARDING_USE_CASES,
  setOnboardingBlocking,
  type OnboardingOrgSizeId,
  type OnboardingSourceId,
  type OnboardingUseCaseId,
} from "@/lib/studio/onboarding";
import { cn } from "@/lib/utils";

type Step = "useCase" | "orgSize" | "source" | "email";

const USE_CASE_ART: Record<OnboardingUseCaseId, string> = {
  personal: "/onboarding/personal.jpg",
  work: "/onboarding/work.jpg",
  education: "/onboarding/education.jpg",
};

const ORG_SIZE_ART: Record<OnboardingOrgSizeId, string> = {
  just_me: "/onboarding/org-1.jpg",
  "2_10": "/onboarding/org-2.jpg",
  "11_50": "/onboarding/org-3.jpg",
  "51_500": "/onboarding/org-4.jpg",
  "501_5000": "/onboarding/org-5.jpg",
  "5001_plus": "/onboarding/org-6.jpg",
};

const SOURCE_ICON = {
  twitter: X,
  linkedin: Newspaper,
  instagram: Sparkles,
  tiktok: Sparkles,
  youtube: Sparkles,
  google: Search,
  ai_tool: Bot,
  newsletter: Podcast,
  friend: UsersRound,
  event: Calendar,
  other: Sparkles,
} as const;

const ease = [0.22, 1, 0.36, 1] as const;

const cardBase =
  "flex h-full w-full cursor-pointer flex-col items-center rounded-2xl border-none bg-muted/25 text-center shadow-none outline-none transition-[background-color,transform,opacity] duration-200 hover:bg-muted/40 active:scale-[0.985] focus-visible:bg-muted/40";

const cardSelected = "bg-muted/55 hover:bg-muted/55";

function ArtFrame({
  src,
  className,
}: {
  src: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative block w-full overflow-hidden rounded-xl bg-muted/30",
        className,
      )}
    >
      <Image
        src={src}
        alt=""
        fill
        sizes="(max-width: 640px) 40vw, 160px"
        className="object-cover"
        priority
      />
    </span>
  );
}

function ChoiceCard({
  label,
  hint,
  selected,
  onClick,
  children,
}: {
  label: string;
  hint?: string | null;
  selected: boolean;
  onClick: () => void;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(cardBase, "gap-3 px-3 py-3.5", selected && cardSelected)}
    >
      {children}
      <span className="w-full px-0.5 text-[13px] font-normal leading-snug tracking-tight text-foreground">
        {label}
      </span>
      {hint ? (
        <span className="-mt-1.5 w-full px-0.5 text-[12px] leading-snug text-muted-foreground">
          {hint}
        </span>
      ) : null}
    </button>
  );
}

function StepShell({
  stepKey,
  children,
}: {
  stepKey: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      key={stepKey}
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0, y: -6 }}
      transition={{ duration: 0.26, ease }}
      className="flex min-h-full flex-col justify-center"
    >
      {children}
    </motion.div>
  );
}

export function StudioOnboarding() {
  const { status } = useSession();
  const t = useTranslations("studio.onboarding");
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<Step>("useCase");
  const [useCase, setUseCase] = useState<OnboardingUseCaseId | null>(null);
  const [orgSize, setOrgSize] = useState<OnboardingOrgSizeId | null>(null);
  const [source, setSource] = useState<OnboardingSourceId | null>(null);
  const [emailOptIn, setEmailOptIn] = useState(true);

  useEffect(() => {
    if (status !== "authenticated") {
      setOpen(false);
      setLoading(false);
      setOnboardingBlocking(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void getOnboardingState().then((res) => {
      if (cancelled) return;
      const needs = res.success && !res.state.completed;
      setOpen(Boolean(needs));
      setOnboardingBlocking(Boolean(needs));
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [status]);

  const steps = useMemo(() => {
    const list: Step[] = ["useCase"];
    if (useCase === "work") list.push("orgSize");
    list.push("source", "email");
    return list;
  }, [useCase]);

  const stepIndex = Math.max(0, steps.indexOf(step));

  const goBack = () => {
    const prev = steps[stepIndex - 1];
    if (prev) setStep(prev);
  };

  const finish = async (opts?: { skip?: boolean; optIn?: boolean }) => {
    if (busy) return;
    setBusy(true);
    try {
      await completeOnboarding({
        skip: opts?.skip,
        useCase,
        orgSize: useCase === "work" ? orgSize : null,
        attribution: source,
        marketingEmailOptIn: opts?.optIn ?? emailOptIn,
      });
      setOpen(false);
      setOnboardingBlocking(false);
      window.dispatchEvent(new CustomEvent("studio:onboarding-done"));
    } finally {
      setBusy(false);
    }
  };

  if (loading || !open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6">
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-muted/70 dark:bg-background/75"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        className="relative flex max-h-[min(92dvh,42rem)] w-full max-w-[42rem] flex-col overflow-hidden rounded-3xl border-none bg-background shadow-none"
        initial={reduce ? false : { opacity: 0, y: 16, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.36, ease }}
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-8 sm:px-9 sm:py-9">
          <AnimatePresence mode="wait">
            {step === "useCase" ? (
              <StepShell stepKey="useCase">
                <div className="mx-auto w-full max-w-lg">
                  <h1 className="text-center text-[1.55rem] font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
                    {t("useCaseTitle")}
                  </h1>
                  <p className="mt-2 text-center text-[13px] text-muted-foreground sm:text-[14px]">
                    {t("useCaseLead")}
                  </p>
                  <div className="mt-8 grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
                    {ONBOARDING_USE_CASES.map((item, index) => (
                      <motion.div
                        key={item.id}
                        className="min-h-0"
                        initial={reduce ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.28,
                          delay: reduce ? 0 : 0.06 + index * 0.045,
                          ease,
                        }}
                      >
                        <ChoiceCard
                          label={t(item.labelKey)}
                          hint={item.hintKey ? t(item.hintKey) : null}
                          selected={useCase === item.id}
                          onClick={() => {
                            setUseCase(item.id);
                            window.setTimeout(() => {
                              setStep(
                                item.id === "work" ? "orgSize" : "source",
                              );
                            }, 140);
                          }}
                        >
                          <ArtFrame
                            src={USE_CASE_ART[item.id]}
                            className="aspect-square"
                          />
                        </ChoiceCard>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </StepShell>
            ) : null}

            {step === "orgSize" ? (
              <StepShell stepKey="orgSize">
                <div className="mx-auto w-full max-w-xl">
                  <h1 className="text-center text-[1.55rem] font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
                    {t("orgSizeTitle")}
                  </h1>
                  <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
                    {ONBOARDING_ORG_SIZES.map((item, index) => (
                      <motion.div
                        key={item.id}
                        className="min-h-0"
                        initial={reduce ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.26,
                          delay: reduce ? 0 : index * 0.035,
                          ease,
                        }}
                      >
                        <ChoiceCard
                          label={t(item.labelKey)}
                          selected={orgSize === item.id}
                          onClick={() => {
                            setOrgSize(item.id);
                            window.setTimeout(() => setStep("source"), 140);
                          }}
                        >
                          <ArtFrame
                            src={ORG_SIZE_ART[item.id]}
                            className="aspect-square"
                          />
                        </ChoiceCard>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </StepShell>
            ) : null}

            {step === "source" ? (
              <StepShell stepKey="source">
                <div className="mx-auto w-full max-w-xl">
                  <h1 className="text-center text-[1.55rem] font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
                    {t("sourceTitle")}
                  </h1>
                  <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 md:gap-2.5">
                    {ONBOARDING_SOURCES.map((item, index) => {
                      const Icon = SOURCE_ICON[item.id] ?? Sparkles;
                      return (
                        <motion.div
                          key={item.id}
                          className="min-h-0"
                          initial={reduce ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.24,
                            delay: reduce ? 0 : index * 0.025,
                            ease,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSource(item.id);
                              window.setTimeout(() => setStep("email"), 140);
                            }}
                            className={cn(
                              cardBase,
                              "min-h-[5.5rem] justify-center gap-2 px-2.5 py-3.5",
                              source === item.id && cardSelected,
                            )}
                          >
                            <Icon className="size-5 stroke-[1.5] text-muted-foreground" />
                            <span className="text-[12.5px] font-normal leading-snug text-foreground">
                              {t(item.labelKey)}
                            </span>
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </StepShell>
            ) : null}

            {step === "email" ? (
              <StepShell stepKey="email">
                <div className="mx-auto grid w-full max-w-2xl gap-7 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:items-center sm:gap-8">
                  <ArtFrame
                    src="/onboarding/email.jpg"
                    className="mx-auto aspect-square w-full max-w-[13rem] rounded-2xl"
                  />
                  <div className="text-center sm:text-left">
                    <h1 className="text-[1.55rem] font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
                      {t("emailTitle")}
                    </h1>
                    <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
                      {t("emailLead")}
                    </p>
                    <p className="mt-2 text-[13px] text-muted-foreground">
                      {t("emailPrivacy")}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={busy}
                        className="rounded-md px-3.5 text-[13px] font-normal"
                        onClick={() => void finish({ optIn: false })}
                      >
                        {t("notNow")}
                      </Button>
                      <Button
                        type="button"
                        disabled={busy}
                        className="rounded-md px-4 text-[13px] font-normal"
                        onClick={() => {
                          setEmailOptIn(true);
                          void finish({ optIn: true });
                        }}
                      >
                        {busy ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          t("optIn")
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </StepShell>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={goBack}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[13px] font-normal text-muted-foreground transition-colors hover:bg-muted/30 hover:text-foreground"
            >
              <ArrowLeft className="size-4 stroke-[1.5]" />
              {t("back")}
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => void finish({ skip: true, optIn: false })}
            className="cursor-pointer text-[13px] font-normal text-muted-foreground transition-colors hover:text-foreground"
          >
            {t("skip")}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
