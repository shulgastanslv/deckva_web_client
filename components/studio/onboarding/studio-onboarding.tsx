"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeftIcon as ArrowLeft } from "@/components/icons/arrow-left";
import { BotIcon as Bot } from "@/components/icons/bot";
import { BriefcaseIcon as Briefcase } from "@/components/icons/briefcase";
import { CalendarIcon as Calendar } from "@/components/icons/calendar";
import { GraduationCapIcon as GraduationCap } from "@/components/icons/graduation-cap";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { MailIcon as Mail } from "@/components/icons/mail";
import { NewspaperIcon as Newspaper } from "@/components/icons/newspaper";
import { PodcastIcon as Podcast } from "@/components/icons/podcast";
import { SearchIcon as Search } from "@/components/icons/search";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { UserIcon as User } from "@/components/icons/user";
import { UsersIcon as Users } from "@/components/icons/users";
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

const USE_CASE_ICON = {
  personal: User,
  work: Briefcase,
  education: GraduationCap,
} as const;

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

function ChoiceCard({
  label,
  hint,
  selected,
  onClick,
  children,
  className,
}: {
  label: string;
  hint?: string | null;
  selected: boolean;
  onClick: () => void;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex cursor-pointer flex-col items-center gap-3 rounded-2xl bg-muted/30 px-3 py-4 text-center transition-[background-color,box-shadow,transform,opacity] duration-200",
        "hover:bg-muted/50 hover:opacity-95 active:scale-[0.98]",
        selected
          ? "bg-primary/15 ring-1 ring-primary/35"
          : "ring-1 ring-transparent hover:ring-border/60",
        className,
      )}
    >
      {children}
      <span className="text-[14px] font-normal tracking-tight text-foreground">
        {label}
      </span>
      {hint ? (
        <span className="-mt-1 text-[12px] leading-snug text-muted-foreground">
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
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease }}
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
        className="absolute inset-0 bg-muted/80 dark:bg-background/80"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        className="relative flex max-h-[min(92dvh,44rem)] w-full max-w-[44rem] flex-col overflow-hidden rounded-3xl border border-border/50 bg-background"
        initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.38, ease }}
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-8 sm:px-10 sm:py-10">
          <AnimatePresence mode="wait">
            {step === "useCase" ? (
              <StepShell stepKey="useCase">
                <div className="mx-auto max-w-xl">
                  <h1 className="text-center text-[1.65rem] font-semibold tracking-tight text-foreground sm:text-[1.85rem]">
                    {t("useCaseTitle")}
                  </h1>
                  <p className="mt-2 text-center text-[14px] text-muted-foreground">
                    {t("useCaseLead")}
                  </p>
                  <div className="mt-8 grid gap-3 sm:grid-cols-3">
                    {ONBOARDING_USE_CASES.map((item, index) => {
                      const Icon = USE_CASE_ICON[item.id];
                      return (
                        <motion.div
                          key={item.id}
                          initial={reduce ? false : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.3,
                            delay: reduce ? 0 : 0.08 + index * 0.05,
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
                            <span className="grid size-20 place-items-center rounded-2xl bg-muted/60 text-foreground transition-colors group-hover:bg-muted">
                              <Icon className="size-8 stroke-[1.5]" />
                            </span>
                          </ChoiceCard>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </StepShell>
            ) : null}

            {step === "orgSize" ? (
              <StepShell stepKey="orgSize">
                <div className="mx-auto max-w-2xl">
                  <h1 className="text-center text-[1.65rem] font-semibold tracking-tight text-foreground sm:text-[1.85rem]">
                    {t("orgSizeTitle")}
                  </h1>
                  <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {ONBOARDING_ORG_SIZES.map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={reduce ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.28,
                          delay: reduce ? 0 : index * 0.04,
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
                          <span className="grid size-16 place-items-center rounded-2xl bg-muted/60 text-foreground">
                            <Users
                              className="stroke-[1.5]"
                              style={{
                                width: 18 + index * 3,
                                height: 18 + index * 3,
                              }}
                            />
                          </span>
                        </ChoiceCard>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </StepShell>
            ) : null}

            {step === "source" ? (
              <StepShell stepKey="source">
                <div className="mx-auto max-w-2xl">
                  <h1 className="text-center text-[1.65rem] font-semibold tracking-tight text-foreground sm:text-[1.85rem]">
                    {t("sourceTitle")}
                  </h1>
                  <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                    {ONBOARDING_SOURCES.map((item, index) => {
                      const Icon = SOURCE_ICON[item.id] ?? Sparkles;
                      return (
                        <motion.div
                          key={item.id}
                          initial={reduce ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.26,
                            delay: reduce ? 0 : index * 0.03,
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
                              "flex h-full w-full cursor-pointer flex-col items-center gap-2.5 rounded-2xl bg-muted/30 px-3 py-4 text-center transition-[background-color,transform,opacity] duration-200",
                              "hover:bg-muted/50 hover:opacity-95 active:scale-[0.98]",
                              source === item.id
                                ? "bg-primary/15 ring-1 ring-primary/35"
                                : "ring-1 ring-transparent hover:ring-border/60",
                            )}
                          >
                            <Icon className="size-5 stroke-[1.5] text-foreground" />
                            <span className="text-[13px] font-normal leading-snug text-foreground">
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
                <div className="mx-auto grid max-w-3xl gap-8 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:items-center">
                  <div className="mx-auto grid size-40 place-items-center rounded-3xl bg-muted/50 text-foreground sm:size-48">
                    <Mail className="size-16 stroke-[1.25]" />
                  </div>
                  <div>
                    <h1 className="text-[1.65rem] font-semibold tracking-tight text-foreground sm:text-[1.85rem]">
                      {t("emailTitle")}
                    </h1>
                    <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
                      {t("emailLead")}
                    </p>
                    <p className="mt-2 text-[13px] text-muted-foreground">
                      {t("emailPrivacy")}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-2">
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

        <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-8">
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={goBack}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[13px] font-normal text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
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
