"use client";

import { BadgePercentIcon as BadgePercent } from "@/components/icons/badge-percent";
import { EyeOffIcon as EyeOff } from "@/components/icons/eye-off";
import { FlameIcon as Flame } from "@/components/icons/flame";
import { GraduationCapIcon as GraduationCap } from "@/components/icons/graduation-cap";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { LightbulbIcon as Lightbulb } from "@/components/icons/lightbulb";
import { ImagesIcon as Images } from "@/components/icons/images";
import { ListChecksIcon as ListChecks } from "@/components/icons/list-checks";
import { MonitorIcon as Monitor } from "@/components/icons/monitor";
import { PackageIcon as Package } from "@/components/icons/package";
import { SmartphoneIcon as Smartphone } from "@/components/icons/smartphone";
import { MessageCircleQuestionIcon as MessageCircleQuestion } from "@/components/icons/message-circle-question";
import { NotebookTextIcon as NotebookText } from "@/components/icons/notebook-text";
import { PaletteIcon as Palette } from "@/components/icons/palette";
import { QuoteIcon as Quote } from "@/components/icons/quote";
import { ScaleIcon as Scale } from "@/components/icons/scale";
import { ScanSearchIcon as ScanSearch } from "@/components/icons/scan-search";
import { SunIcon as Sun } from "@/components/icons/sun";
import { normalizeStyleKey } from "@/lib/studio/ai-style-label";
import { isStyleKey } from "@/lib/studio/style-keys";
import { styleIconTone } from "@/lib/studio/styles";
import { cn } from "@/lib/utils";

export function StyleGlyph({
  name,
  className,
  colored = true,
}: {
  name: string | null | undefined;
  className?: string;
  colored?: boolean;
}) {
  const key = normalizeStyleKey(name ?? "")
    .replace(/^s[_-]/, "")
    .replace(/-/g, "_");
  const tone = colored ? styleIconTone(name ?? "") : "text-muted-foreground";
  const iconClass = cn(tone, className);

  if (!isStyleKey(key)) {
    return <Palette className={iconClass} />;
  }

  switch (key) {
    case "aesthetic":
      return <Palette className={iconClass} />;
    case "base":
      return <Layers className={iconClass} />;
    case "cheatsheet":
      return <NotebookText className={iconClass} />;
    case "checklist":
      return <ListChecks className={iconClass} />;
    case "dev_tools":
      return <Monitor className={iconClass} />;
    case "faq":
      return <MessageCircleQuestion className={iconClass} />;
    case "finish_phrase":
      return <Quote className={iconClass} />;
    case "flash_sale":
      return <BadgePercent className={iconClass} />;
    case "hidden_features":
      return <EyeOff className={iconClass} />;
    case "hot_take":
      return <Flame className={iconClass} />;
    case "industry_secrets":
      return <ScanSearch className={iconClass} />;
    case "lifehacks":
      return <Lightbulb className={iconClass} />;
    case "mini_lessons":
      return <GraduationCap className={iconClass} />;
    case "mood":
      return <Images className={iconClass} />;
    case "objection":
      return <Scale className={iconClass} />;
    case "resources":
      return <Package className={iconClass} />;
    case "screenshots":
      return <Smartphone className={iconClass} />;
    case "vibe":
      return <Sun className={iconClass} />;
  }
}
