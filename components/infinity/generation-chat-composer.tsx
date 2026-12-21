"use client";

import { useEffect, useRef } from "react";

import { ChatCommandsMenu } from "@/components/infinity/chat-commands-menu";
import { GenerationBusyStatus } from "@/components/infinity/generation-busy-status";
import { GenerationSelectionBar } from "@/components/infinity/generation-selection-bar";
import { GenerationStylePopover } from "@/components/infinity/generation-style-popover";
import { ArrowUpIcon as ArrowUp } from "@/components/icons/arrow-up";
import { LightbulbIcon as Lightbulb } from "@/components/icons/lightbulb";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import { controlSize } from "@/components/ui/control";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import type { SelectedCanvasObject } from "@/lib/infinity/selected-object";
import type { SelectedObjectActionId } from "@/lib/studio/selected-object-actions";
import { cn } from "@/lib/utils";

export function GenerationChatComposer({
  slashMenuOpen,
  slashFilter,
  exploreCommands,
  favoriteCommands,
  personalCommands,
  onPickCommand,
  onCreateStyle,
  onFavorite,
  activeCommand,
  onClearCommand,
  topic,
  onTopicChange,
  placeholder,
  placeholderWithSlash,
  onSubmit,
  onCancel,
  onConfirm,
  confirmOnEnter = false,
  working,
  locked = false,
  thinking,
  onThinkingToggle,
  stylesOpen,
  onStylesOpenChange,
  stylesQuery,
  onStylesQueryChange,
  styleName,
  selectedStyleLabel,
  onPickAuto,
  compact = false,
  submitMinLength = 2,
  submitOnEnter = false,
  focusNonce = null,
  publishHint = null,
  selectedLabel = null,
  selectedPreview = null,
  selected = null,
  carouselPublic = false,
  selectionActions = [],
  onClearSelection,
  onSelectionAction,
  labels,
}: {
  slashMenuOpen: boolean;
  slashFilter: string;
  exploreCommands: ChatCommand[];
  favoriteCommands: ChatCommand[];
  personalCommands: ChatCommand[];
  onPickCommand: (command: ChatCommand) => void;
  onCreateStyle: () => void;
  onFavorite?: (personalId: string) => void;
  activeCommand: ChatCommand | null;
  onClearCommand: () => void;
  topic: string;
  onTopicChange: (value: string) => void;
  placeholder: string;
  placeholderWithSlash: string;
  onSubmit: () => void;
  onCancel: () => void;
  onConfirm?: () => void;
  confirmOnEnter?: boolean;
  working: boolean;
  locked?: boolean;
  thinking: boolean;
  onThinkingToggle: () => void;
  stylesOpen: boolean;
  onStylesOpenChange: (open: boolean) => void;
  stylesQuery: string;
  onStylesQueryChange: (value: string) => void;
  styleName: string | null;
  selectedStyleLabel: string | null;
  onPickAuto: () => void;
  compact?: boolean;
  submitMinLength?: number;
  submitOnEnter?: boolean;
  focusNonce?: string | null;
  publishHint?: string | null;
  selectedLabel?: string | null;
  selectedPreview?: string | null;
  selected?: SelectedCanvasObject | null;
  carouselPublic?: boolean;
  selectionActions?: { id: SelectedObjectActionId; label: string }[];
  onClearSelection?: () => void;
  onSelectionAction?: (id: SelectedObjectActionId) => void;
  labels: {
    clearCommand: string;
    styles: string;
    thinking: string;
    thinkingHint: string;
    thinkingOn: string;
    thinkingOff: string;
    cancelGenerate: string;
    cancelPublish?: string;
    generate: string;
    selected?: string;
    clearSelection?: string;
    publicSuggestTitle?: string;
    publicAsImage?: string;
    publicAsSlide?: string;
    publicAsElement?: string;
    publicAsCarousel?: string;
    updateCarousel?: string;
    makePrivate?: string;
    makeCarouselPrivate?: string;
    notNow?: string;
  };
}) {
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!focusNonce) return;
    const timer = window.setTimeout(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
    }, 50);
    return () => window.clearTimeout(timer);
  }, [focusNonce]);

  return (
    <div
      className={cn(
        "relative shrink-0 px-3.5 pt-1",
        compact
          ? "pb-[max(0.85rem,env(safe-area-inset-bottom))]"
          : "pb-2.5",
      )}
    >
      <ChatCommandsMenu
        open={slashMenuOpen && !working && !locked}
        query={slashFilter}
        explore={exploreCommands}
        favorites={favoriteCommands}
        personal={personalCommands}
        activeCommandId={activeCommand?.id ?? null}
        activeStyleName={styleName}
        onSelect={onPickCommand}
        onCreate={onCreateStyle}
        onFavorite={onFavorite}
      />
      <GenerationBusyStatus working={working} />
      <div
        className={cn(
          "rounded-2xl bg-muted/40 dark:bg-muted/30",
          compact ? "rounded-[1.35rem] p-3" : "rounded-md p-2",
          publishHint && "bg-muted/70 dark:bg-muted/50",
        )}
      >
        {publishHint ? (
          <div className="mb-1.5 flex items-center justify-between gap-2 px-1">
            <p className="text-[12px] font-normal text-foreground">{publishHint}</p>
            <button
              type="button"
              className="shrink-0 rounded-md px-2 py-1 text-[12px] font-normal text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              onClick={onCancel}
            >
              {labels.cancelPublish ?? labels.cancelGenerate}
            </button>
          </div>
        ) : null}
        {selectedLabel ? (
          <GenerationSelectionBar
            label={selectedLabel}
            preview={selectedPreview}
            selected={selected}
            carouselPublic={carouselPublic}
            actions={selectionActions}
            disabled={working || locked}
            onClear={() => onClearSelection?.()}
            onAction={(id) => onSelectionAction?.(id)}
            labels={{
              selected: labels.selected ?? "",
              clearSelection: labels.clearSelection ?? "",
              publicSuggestTitle: labels.publicSuggestTitle ?? "",
              publicAsImage: labels.publicAsImage ?? "",
              publicAsSlide: labels.publicAsSlide ?? "",
              publicAsElement: labels.publicAsElement ?? "",
              publicAsCarousel: labels.publicAsCarousel ?? "",
              updateCarousel: labels.updateCarousel ?? "",
              makePrivate: labels.makePrivate ?? "",
              makeCarouselPrivate: labels.makeCarouselPrivate ?? "",
              notNow: labels.notNow ?? "",
            }}
          />
        ) : null}
        {activeCommand ? (
          <div className="mb-1.5 flex items-center gap-1 px-0.5">
            <span className="inline-flex min-w-0 items-center gap-1.5 rounded-md bg-background/80 px-2.5 py-1.5 text-[12px] font-normal text-foreground">
              <Sparkles className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
              <span className="truncate">{activeCommand.title}</span>
            </span>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7 rounded-md text-muted-foreground"
              aria-label={labels.clearCommand}
              onClick={onClearCommand}
            >
              <X className="size-3.5 stroke-[1.5]" />
            </Button>
          </div>
        ) : null}
        <textarea
          ref={inputRef}
          value={topic}
          onChange={(e) => onTopicChange(e.target.value)}
          placeholder={
            publishHint || activeCommand ? placeholder : placeholderWithSlash
          }
          rows={compact ? 2 : 3}
          disabled={locked}
          className="w-full resize-none rounded-md border-none bg-transparent px-1.5 py-1.5 text-[13px] leading-relaxed text-foreground shadow-none outline-none placeholder:text-muted-foreground disabled:opacity-60"
          onKeyDown={(e) => {
            if (e.key === "Escape" && slashMenuOpen) {
              e.preventDefault();
              onTopicChange("");
              return;
            }
            if (e.key !== "Enter" || e.shiftKey) return;
            if (confirmOnEnter && !e.metaKey && !e.ctrlKey) {
              e.preventDefault();
              if (working || locked) return;
              onConfirm?.();
              return;
            }
            if (submitOnEnter || e.metaKey || e.ctrlKey) {
              e.preventDefault();
              if (working || locked) return;
              void onSubmit();
            }
          }}
        />
        <div className="mt-1 flex items-center gap-0.5">
          <GenerationStylePopover
            open={stylesOpen && !locked}
            onOpenChange={(open) => {
              if (locked) return;
              onStylesOpenChange(open);
            }}
            stylesQuery={stylesQuery}
            onStylesQueryChange={onStylesQueryChange}
            exploreCommands={exploreCommands}
            favoriteCommands={favoriteCommands}
            personalCommands={personalCommands}
            activeCommandId={activeCommand?.id ?? null}
            styleName={styleName}
            selectedStyleLabel={selectedStyleLabel}
            onPickCommand={onPickCommand}
            onPickAuto={onPickAuto}
            onCreateStyle={onCreateStyle}
            onFavorite={onFavorite}
            labels={{ styles: labels.styles }}
          />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className={cn(
                  "rounded-md",
                  thinking
                    ? "text-sky-600 hover:text-sky-600 dark:text-sky-400 dark:hover:text-sky-400"
                    : "text-muted-foreground",
                )}
                aria-label={thinking ? labels.thinkingOn : labels.thinkingOff}
                aria-pressed={thinking}
                disabled={locked}
                onClick={onThinkingToggle}
              >
                <Lightbulb className="size-4 stroke-[1.5]" />
              </Button>
            </TooltipTrigger>
            <TooltipContent
              side="top"
              sideOffset={8}
              className="max-w-[14rem] flex-col items-start gap-0.5 px-3 py-2"
            >
              <span className="text-[13px] font-semibold">{labels.thinking}</span>
              <span className="text-[12px] font-normal opacity-80">
                {labels.thinkingHint}
              </span>
            </TooltipContent>
          </Tooltip>

          <div className="flex-1" />

          {working || locked ? (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={cn(
                controlSize,
                "shrink-0 rounded-full bg-foreground text-background hover:bg-foreground/90 hover:text-background disabled:opacity-40",
              )}
              aria-label={labels.cancelGenerate}
              onClick={onCancel}
            >
              <span className="block size-[14px] rounded-[3.5px] bg-current" />
            </Button>
          ) : (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={cn(
                controlSize,
                "shrink-0 rounded-full bg-foreground text-background hover:bg-foreground/90 hover:text-background disabled:opacity-40",
              )}
              disabled={
                locked ||
                topic.trim().length < submitMinLength ||
                slashMenuOpen
              }
              aria-label={labels.generate}
              onClick={() => void onSubmit()}
            >
              <ArrowUp className="size-5 stroke-[1.5]" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
