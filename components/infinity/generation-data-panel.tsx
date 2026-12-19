"use client";

import { useEffect, useState } from "react";

import {
  ClarifyingQuestion,
  type QuestionAnswer,
} from "@/components/clarifying-question";
import {
  useAiStylesQuery,
  usePersonalStylesQuery,
} from "@/lib/studio/query-hooks";
import { resolveCatalogStyles } from "@/lib/studio/ai-style-ids";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { Button } from "@/components/ui/button";

const SLIDE_OPTIONS = [4, 5, 6, 7, 8, 9, 10, 12];
const STYLE_AUTO = "__auto__";
const STYLE_YES = "__yes__";
const STYLE_KEEP = "__keep__";
const BRAND_NONE = "__none__";

type Step = "useStyle" | "pickStyle" | "slides" | "brandNeed" | "brand" | "confirm";

export function GenerationDataPanel({
  skillId,
  styleName,
  slidesCount,
  brandHandle,
  canConfirm,
  localizeStyle,
  onSkillChange,
  onStyleChange,
  onSlidesChange,
  onBrandChange,
  onConfirm,
  onDismiss,
  onSaveAsSkill,
  labels,
}: {
  skillId: string | null;
  styleName: string | null;
  slidesCount: number;
  brandHandle: string | null;
  canConfirm: boolean;
  localizeStyle: (name: string) => string;
  onSkillChange: (skillId: string | null) => void;
  onStyleChange: (styleName: string | null) => void;
  onSlidesChange: (count: number) => void;
  onBrandChange: (handle: string | null) => void;
  onConfirm: () => void;
  onDismiss: () => void;
  onSaveAsSkill?: () => void;
  labels: {
    title: string;
    skill: string;
    skillNone: string;
    slides: string;
    brand: string;
    brandNone: string;
    brandPlaceholder: string;
    confirm: string;
    dismiss: string;
    saveAsSkill: string;
    askUseStyle: string;
    askStyle: string;
    askSlides: string;
    askBrandNeed: string;
    askBrand: string;
    brandNeedYes: string;
    brandNeedNo: string;
    useStyleYes: string;
    useStyleAuto: string;
    useStyleKeep: string;
    styleAuto: string;
    somethingElse: string;
    agentWillDecide: string;
  };
}) {
  const stylesQuery = useAiStylesQuery();
  const personalStylesQuery = usePersonalStylesQuery();
  const styles = resolveCatalogStyles(stylesQuery.data);
  const skills = personalStylesQuery.data ?? [];
  const [step, setStep] = useState<Step>("useStyle");
  const carouselSkills = skills.filter((item) => item.kind === "CAROUSEL");
  const slideChoices = SLIDE_OPTIONS.includes(slidesCount)
    ? SLIDE_OPTIONS
    : [...SLIDE_OPTIONS, slidesCount].sort((a, b) => a - b);
  const currentStyleLabel = styleName
    ? localizeStyle(styleName)
    : skillId
      ? (carouselSkills.find((row) => row.id === skillId)?.name ?? labels.styleAuto)
      : labels.styleAuto;

  useEffect(() => {
    setStep(styleName || skillId ? "slides" : "useStyle");
  }, [skillId, styleName]);

  const styleOptions = [
    { id: STYLE_AUTO, label: labels.styleAuto },
    ...carouselSkills.slice(0, 6).map((item) => ({
      id: `skill:${item.id}`,
      label: item.name,
    })),
    ...styles.slice(0, 8).map((item) => ({
      id: `style:${item.name}`,
      label: localizeStyle(item.name),
    })),
  ];

  const onUseStyle = (answer: QuestionAnswer) => {
    const id = answer.ids[0];
    if (id === STYLE_AUTO) {
      onSkillChange(null);
      onStyleChange(null);
      setStep("slides");
      return;
    }
    if (id === STYLE_KEEP) {
      setStep("slides");
      return;
    }
    setStep("pickStyle");
  };

  const onPickStyle = (answer: QuestionAnswer) => {
    const id = answer.ids[0];
    if (!id || id === STYLE_AUTO) {
      onSkillChange(null);
      onStyleChange(null);
      setStep("slides");
      return;
    }
    if (id.startsWith("skill:")) {
      onSkillChange(id.slice("skill:".length));
      setStep("slides");
      return;
    }
    if (id.startsWith("style:")) {
      onSkillChange(null);
      onStyleChange(id.slice("style:".length));
    }
    setStep("slides");
  };

  const onPickSlides = (answer: QuestionAnswer) => {
    const count = Number(answer.ids[0]);
    if (Number.isFinite(count) && count > 0) onSlidesChange(count);
    setStep("brandNeed");
  };

  const onPickBrandNeed = (answer: QuestionAnswer) => {
    if (answer.ids[0] === "yes") {
      setStep("brand");
      return;
    }
    onBrandChange(null);
    setStep("confirm");
  };

  const onPickBrand = (answer: QuestionAnswer) => {
    if (answer.other?.trim()) {
      onBrandChange(answer.other.trim());
    } else if (answer.ids[0] === BRAND_NONE || !answer.ids[0]) {
      onBrandChange(null);
    }
    setStep("confirm");
  };

  if (step === "useStyle") {
    const hasChoice = Boolean(styleName || skillId);
    return (
      <ClarifyingQuestion
        key="useStyle"
        question={labels.askUseStyle}
        options={
          hasChoice
            ? [
                {
                  id: STYLE_KEEP,
                  label: labels.useStyleKeep.replaceAll(
                    "{style}",
                    currentStyleLabel,
                  ),
                },
                { id: STYLE_YES, label: labels.useStyleYes },
                { id: STYLE_AUTO, label: labels.useStyleAuto },
              ]
            : [
                { id: STYLE_YES, label: labels.useStyleYes },
                { id: STYLE_AUTO, label: labels.useStyleAuto },
              ]
        }
        allowOther={false}
        onAnswer={onUseStyle}
      />
    );
  }

  if (step === "pickStyle") {
    return (
      <ClarifyingQuestion
        key="pickStyle"
        question={labels.askStyle}
        options={styleOptions}
        allowOther={false}
        onAnswer={onPickStyle}
      />
    );
  }

  if (step === "slides") {
    return (
      <ClarifyingQuestion
        key="slides"
        question={labels.askSlides}
        options={slideChoices.map((count) => ({
          id: String(count),
          label: String(count),
        }))}
        allowOther={false}
        onAnswer={onPickSlides}
      />
    );
  }

  if (step === "brandNeed") {
    return (
      <ClarifyingQuestion
        key="brandNeed"
        question={labels.askBrandNeed}
        options={[
          { id: "yes", label: labels.brandNeedYes },
          { id: "no", label: labels.brandNeedNo },
        ]}
        allowOther={false}
        onAnswer={onPickBrandNeed}
      />
    );
  }

  if (step === "brand") {
    return (
      <ClarifyingQuestion
        key="brand"
        question={labels.askBrand}
        options={[{ id: BRAND_NONE, label: labels.brandNone }]}
        allowOther
        otherLabel={labels.brandPlaceholder}
        onAnswer={onPickBrand}
      />
    );
  }

  return (
    <div className="rounded-md bg-muted/40 p-4 dark:bg-muted/40">
      <p className="text-[13px] font-normal text-muted-foreground">
        {labels.title}
      </p>
      <dl className="mt-2.5 grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[13px]">
        <dt className="font-normal text-muted-foreground">{labels.skill}</dt>
        <dd className="truncate font-normal text-foreground">
          {skillId
            ? (carouselSkills.find((row) => row.id === skillId)?.name ??
              labels.skillNone)
            : labels.skillNone}
        </dd>
        <dt className="font-normal text-muted-foreground">{labels.styleAuto}</dt>
        <dd className="truncate font-normal text-foreground">{currentStyleLabel}</dd>
        <dt className="font-normal text-muted-foreground">{labels.slides}</dt>
        <dd className="font-normal text-foreground">{slidesCount}</dd>
        <dt className="font-normal text-muted-foreground">{labels.brand}</dt>
        <dd className="truncate font-normal text-foreground">
          {brandHandle?.trim() || labels.brandNone}
        </dd>
      </dl>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          size="xs"
          className="w-auto gap-1.5 font-normal"
          disabled={!canConfirm}
          onClick={onConfirm}
        >
          <Sparkles className="size-3.5 stroke-[1.5]" />
          {labels.confirm}
        </Button>
        {onSaveAsSkill ? (
          <Button
            type="button"
            size="xs"
            variant="secondary"
            className="w-auto font-normal"
            onClick={onSaveAsSkill}
          >
            {labels.saveAsSkill}
          </Button>
        ) : null}
        <Button
          type="button"
          size="xs"
          variant="ghost"
          className="w-auto font-normal text-muted-foreground"
          onClick={onDismiss}
        >
          {labels.dismiss}
        </Button>
      </div>
    </div>
  );
}
