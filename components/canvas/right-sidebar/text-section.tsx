"use client";

import { useTranslations } from "next-intl";
import { ListIcon as List } from "@/components/icons/list";
import { ListOrderedIcon as ListOrdered } from "@/components/icons/list-ordered";
import { WandIcon as WandSparkles } from "@/components/icons/wand";
import { Button } from "@/components/ui/button";
import { CollapsibleGroup } from "@/components/ui/collapsible-group";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { FontSelect } from "@/components/canvas/font-select";
import { TEXT_STYLES } from "@/lib/canvas/document";
import { applyCarouselFont } from "@/lib/canvas/apply-carousel-font";
import { isObjectOutOfBounds } from "@/lib/canvas/auto-flow";
import { clampTextContent, TEXT_CONTENT_MAX } from "@/lib/canvas/text-refactor";
import { cn } from "@/lib/utils";
import { Segmented } from "@/components/canvas/right-sidebar/chips";
import { NumberField } from "@/components/canvas/right-sidebar/fields";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";
import { SlideScope } from "@/components/canvas/right-sidebar/slide-scope";
import { TextStyleControls } from "@/components/canvas/right-sidebar/text-style-controls";
import { btnRound } from "@/components/canvas/right-sidebar/types";

export function TextSection() {
  const t = useTranslations("editor.inspector");
  const api = useInspector();
  if (!api.isText || !api.formValues) return null;
  const text = api.formValues.text ?? "";
  const overflow =
    api.selectedObject &&
    isObjectOutOfBounds(api.selectedObject, api.canvasDimensions.width, api.canvasDimensions.height);

  return (
    <CollapsibleGroup id="rs-text" title={t("typography")} defaultOpen>
      <textarea
        rows={6}
        maxLength={TEXT_CONTENT_MAX}
        value={text}
        onChange={(event) => api.updateProp("text", clampTextContent(event.target.value))}
        placeholder={t("textContent")}
        className="min-h-[140px] w-full resize-y rounded-2xl bg-muted/40 p-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
      />
      <p
        className={cn(
          "text-[12px] leading-snug tabular-nums",
          text.length >= TEXT_CONTENT_MAX ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {text.length} / {TEXT_CONTENT_MAX}
      </p>
      {overflow ? (
        <SidebarTip label={t("refactorParagraphs")} className="w-full">
          <Button
            type="button"
            variant="secondary"
            className="w-full gap-1.5 rounded-md border-none bg-muted/40 text-[13px] font-medium shadow-none hover:bg-muted/60"
            onClick={() => api.applyTextRefactor("paragraphs")}
          >
            <WandSparkles className="size-5 stroke-[1.5]" />
            {t("refactorParagraphs")}
          </Button>
        </SidebarTip>
      ) : null}
      <div className="grid grid-cols-2 gap-1.5">
        <TextStyleControls clusterClassName="w-full min-w-0 [&>*]:min-w-0 [&>*]:flex-1" />
        <Segmented
          value={api.formValues.textAlign ?? "left"}
          options={api.textAlignOptions}
          onChange={(align) => api.updateProp("textAlign", align)}
          className="w-full min-w-0"
        />
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <ListButton label={t("bullets")} onClick={() => api.applyTextList("bullet")}>
          <List className="size-5" />
          {t("bullets")}
        </ListButton>
        <ListButton label={t("numbers")} onClick={() => api.applyTextList("number")}>
          <ListOrdered className="size-5" />
          {t("numbers")}
        </ListButton>
      </div>
      <FontSelect
        value={api.formValues.fontFamily ?? "Inter"}
        onChange={(family) => api.changeFont(family, true)}
      />
      {api.fontOffer ? (
        <SlideScope
          prompt={`Use ${api.fontOffer} on which slides?`}
          onAll={() => {
            applyCarouselFont(api.fontOffer!, api.manager);
            api.setFontOffer(null);
          }}
          onMarked={() => {
            applyCarouselFont(api.fontOffer!, api.manager, api.markedSlideIds);
            api.setFontOffer(null);
          }}
          onThis={() => api.setFontOffer(null)}
        />
      ) : null}
      <NumberField
        label={t("size")}
        value={api.formValues.fontSize ?? 32}
        onChange={(value) => {
          api.updateProp("fontSize", value);
          api.noteStyleEdit();
        }}
        min={10}
        max={500}
        unit="px"
      />
      <NumberField
        label={t("lineHeight")}
        value={api.formValues.lineHeight ?? 1.16}
        onChange={(value) => api.updateProp("lineHeight", value)}
        min={0.8}
        max={2.5}
        step={0.05}
        decimals={2}
      />
      <NumberField
        label={t("letterSpacing")}
        value={api.formValues.charSpacing ?? 0}
        onChange={(value) => api.updateProp("charSpacing", value)}
        min={-200}
        max={800}
        step={10}
      />
      {api.styleOffer ? (
        <SlideScope
          prompt={`Update every ${TEXT_STYLES.find((style) => style.id === api.styleOffer)?.label.toLowerCase()} on which slides?`}
          onAll={api.applyStyleToCarousel}
          onMarked={() => api.applyStyleToSlides(api.markedSlideIds)}
          onThis={() => api.setStyleOffer(null)}
        />
      ) : null}
    </CollapsibleGroup>
  );
}

function ListButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <SidebarTip label={label} className="w-full">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={`w-full justify-center gap-1.5 bg-muted/40 text-[13px] font-normal ${btnRound}`}
        onClick={onClick}
      >
        {children}
      </Button>
    </SidebarTip>
  );
}
