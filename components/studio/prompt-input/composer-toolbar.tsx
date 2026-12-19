"use client";

import { ArrowUpIcon as ArrowUp } from "@/components/icons/arrow-up";
import { AudioLinesIcon as AudioLines } from "@/components/icons/audio-lines";
import { BrainIcon as Brain } from "@/components/icons/brain";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { Button } from "@/components/ui/button";
import { controlSize } from "@/components/ui/control";
import { VoiceInput } from "@/components/voice-input";
import type { useDictate } from "@/hooks/use-dictate";
import { cn } from "@/lib/utils";

import { PromptPlusMenu } from "./plus-menu";
import type { AttachedAsset } from "./types";
import type { BrandKitListItem } from "@/actions/brand-kit";
import type { MediaAssetListItem } from "@/actions/assets";
import type { ChatCommand } from "@/lib/studio/chat-commands";

export function ComposerToolbar({
  plusOpen,
  onPlusOpenChange,
  busy,
  tPrompt,
  tConnectors,
  tAi,
  openAttachFiles,
  libraryLoaded,
  libraryLoading,
  libraryAssets,
  attached,
  loadLibraryAssets,
  attachLibraryAsset,
  brandKitsLoaded,
  brandKitsLoading,
  brandKits,
  brandKitId,
  brandKitName,
  loadBrandKits,
  activeCommandId,
  selectedStyleName,
  pickStyleCommand,
  openSkillCreator,
  thinking,
  onToggleThinking,
  dictate,
  showSend,
  uploadsBusy,
  hasTopic,
  onGenerate,
}: {
  plusOpen: boolean;
  onPlusOpenChange: (open: boolean) => void;
  busy: boolean;
  tPrompt: (key: string) => string;
  tConnectors: (key: string) => string;
  tAi: (key: string) => string;
  openAttachFiles: () => void;
  libraryLoaded: boolean;
  libraryLoading: boolean;
  libraryAssets: MediaAssetListItem[];
  attached: AttachedAsset[];
  loadLibraryAssets: () => void;
  attachLibraryAsset: (asset: MediaAssetListItem) => void;
  brandKitsLoaded: boolean;
  brandKitsLoading: boolean;
  brandKits: BrandKitListItem[];
  brandKitId: string | null;
  brandKitName: string | null;
  loadBrandKits: () => void;
  activeCommandId: string | null;
  selectedStyleName: string | null;
  pickStyleCommand: (command: ChatCommand) => void;
  openSkillCreator: () => void;
  thinking: boolean;
  onToggleThinking: () => void;
  dictate: ReturnType<typeof useDictate>;
  showSend: boolean;
  uploadsBusy: boolean;
  hasTopic: boolean;
  onGenerate: () => void;
}) {
  return (
    <div className="flex w-full min-w-0 items-center gap-1 sm:gap-1.5">
      <div className="flex shrink-0 items-center">
        <PromptPlusMenu
          plusOpen={plusOpen}
          onPlusOpenChange={onPlusOpenChange}
          busy={busy}
          tPrompt={tPrompt}
          tConnectors={tConnectors}
          openAttachFiles={openAttachFiles}
          libraryLoaded={libraryLoaded}
          libraryLoading={libraryLoading}
          libraryAssets={libraryAssets}
          attached={attached}
          loadLibraryAssets={loadLibraryAssets}
          attachLibraryAsset={attachLibraryAsset}
          brandKitsLoaded={brandKitsLoaded}
          brandKitsLoading={brandKitsLoading}
          brandKits={brandKits}
          brandKitId={brandKitId}
          brandKitName={brandKitName}
          loadBrandKits={loadBrandKits}
          activeCommandId={activeCommandId}
          selectedStyleName={selectedStyleName}
          pickStyleCommand={pickStyleCommand}
          openSkillCreator={openSkillCreator}
        />
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
        <Button
          type="button"
          variant="ghost"
          disabled={busy}
          aria-pressed={thinking}
          aria-label={
            thinking ? tPrompt("thinkingOn") : tPrompt("thinkingOff")
          }
          title={tPrompt("thinkingHint")}
          onClick={onToggleThinking}
          className={cn(
            "shrink-0 gap-1.5 rounded-full px-2.5 text-[13px] font-normal sm:px-3",
            thinking
              ? "bg-muted/50 text-foreground hover:bg-muted/60"
              : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
          )}
        >
          <Brain
            className={cn(
              "size-5 stroke-[1.5]",
              thinking
                ? "text-sky-600 dark:text-sky-400"
                : "text-muted-foreground",
            )}
          />
          <span className="hidden sm:inline">{tPrompt("think")}</span>
        </Button>
        <VoiceInput
          align="end"
          className="shrink-0"
          status={dictate.status}
          level={dictate.level}
          startedAt={dictate.startedAt}
          transcript={dictate.transcript}
          onStart={busy ? undefined : dictate.start}
          onStop={dictate.stop}
          onCancel={dictate.cancel}
          errorText={
            dictate.status === "blocked"
              ? tAi("micBlockedHint")
              : tAi("micMissedHint")
          }
        />
        {showSend ? (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className={cn(
              controlSize,
              "shrink-0 rounded-full bg-foreground text-background transition-transform hover:bg-foreground/90 hover:text-background active:scale-[0.96] disabled:opacity-40 motion-reduce:transform-none",
            )}
            disabled={busy || uploadsBusy || !hasTopic}
            aria-label={
              busy ? tPrompt("generating") : tPrompt("generateConfirm")
            }
            onClick={onGenerate}
          >
            {busy ? (
              <Loader2 className="size-5 animate-spin stroke-[1.5]" />
            ) : (
              <ArrowUp className="size-5 stroke-[1.5]" />
            )}
          </Button>
        ) : (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className={cn(
              controlSize,
              "shrink-0 rounded-full bg-primary text-primary-foreground transition-transform hover:bg-primary/90 hover:text-primary-foreground active:scale-[0.96] motion-reduce:transform-none",
            )}
            disabled={busy}
            aria-label={tAi("dictate")}
            onClick={() => {
              if (busy) return;
              void dictate.start();
            }}
          >
            <AudioLines className="size-5 stroke-[1.5]" />
          </Button>
        )}
      </div>
    </div>
  );
}
