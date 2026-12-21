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

  const rows = [
    {
      label: labels.skill,
      value: skillId
        ? (carouselSkills.find((row) => row.id === skillId)?.name ??
          labels.skillNone)
        : labels.skillNone,
    },
    { label: labels.styleAuto, value: currentStyleLabel },
    { label: labels.slides, value: String(slidesCount) },
    {
      label: labels.brand,
      value: brandHandle?.trim() || labels.brandNone,
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[13px] font-normal text-muted-foreground">
        {labels.title}
      </p>
      <div className="flex flex-col gap-1.5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex flex-col gap-0.5 rounded-md bg-muted/40 px-3 py-2"
          >
            <span className="text-[12px] font-normal text-muted-foreground">
              {row.label}
            </span>
            <span className="truncate text-[13px] font-normal text-foreground">
              {row.value}
            </span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-1.5">
        <Button
          type="button"
          className="w-full gap-1.5 font-normal"
          disabled={!canConfirm}
          onClick={onConfirm}
        >
          <Sparkles className="size-5 stroke-[1.5]" />
          {labels.confirm}
        </Button>
        {onSaveAsSkill ? (
          <Button
            type="button"
            variant="secondary"
            className="w-full font-normal"
            onClick={onSaveAsSkill}
          >
            {labels.saveAsSkill}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          className="w-full font-normal text-muted-foreground"
          onClick={onDismiss}
        >
          {labels.dismiss}
        </Button>
      </div>
    </div>
  );
}
