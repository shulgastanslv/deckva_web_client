"use client";

import {
  ClarifyingQuestion,
  type QuestionAnswer,
} from "@/components/clarifying-question";
import { GenerationEmptyCommands } from "@/components/infinity/generation-empty-commands";
import { PencilIcon as Pencil } from "@/components/icons/pencil";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { TrashIcon as Trash } from "@/components/icons/trash";
import {
  ThinkingTrace,
  type ThinkingStatus,
  type ThinkingStep,
} from "@/components/thinking-trace";
import { Button } from "@/components/ui/button";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import {
  answerFromFollowUp,
  freshSuggestions,
  lastLiveQuestionIndex,
  type LocalChatMessage,
} from "@/lib/studio/chat-message";
import {
  ChatMessageKind,
  ChatMessageRole,
} from "@/lib/studio/chat-types";

export function GenerationChatThread({
  chatMessages,
  working,
  traceStatus,
  traceSteps,
  traceStartedAt,
  outputting,
  awaitingConsent,
  answers,
  emptyCommands,
  activeCommandId,
  activeStyleName,
  onPickCommand,
  onOpenAllStyles,
  onEditMessage,
  onRemoveMessage,
  onOpenGallery,
  onAnswerClarifying,
  onSkipToConsent,
  onConfirmGenerate,
  onDismissConsent,
  canConfirmGenerate,
  onOpenCanvas,
  seamless = false,
  labels,
}: {
  chatMessages: LocalChatMessage[];
  working: boolean;
  traceStatus: ThinkingStatus;
  traceSteps: ThinkingStep[];
  traceStartedAt: number | undefined;
  outputting: boolean;
  awaitingConsent: boolean;
  answers: string[];
  emptyCommands: ChatCommand[];
  activeCommandId?: string | null;
  activeStyleName?: string | null;
  onPickCommand: (command: ChatCommand) => void;
  onOpenAllStyles: () => void;
  onEditMessage: (item: LocalChatMessage) => void;
  onRemoveMessage: (messageId: string, andAfter: boolean) => void;
  onOpenGallery: (urls: string[], index: number, title: string) => void;
  onAnswerClarifying: (answer: QuestionAnswer) => void;
  onSkipToConsent: () => void;
  onConfirmGenerate: () => void;
  onDismissConsent: () => void;
  canConfirmGenerate: boolean;
  onOpenCanvas?: () => void;
  /** Fullscreen chat: stick messages to the bottom, softer padding. */
  seamless?: boolean;
  labels: {
    thinking: string;
    outputting: string;
    cancelled: string;
    thoughtThrough: string;
    traceGenerate: string;
    editMessage: string;
    deleteMessage: string;
    somethingElse: string;
    agentWillDecide: string;
    consentTitle: string;
    consentBody: string;
    consentYes: string;
    consentNo: string;
    tryCommands: string;
    allStyles: string;
    openCanvas: string;
    openCanvasHint: string;
  };
}) {
  const empty =
    chatMessages.length === 0 && !working && traceSteps.length === 0;
  const liveQuestionIndex = lastLiveQuestionIndex(chatMessages);
  const hasGeneratedOutput = chatMessages.some(
    (m) =>
      m.role === ChatMessageRole.Generation ||
      m.kind === ChatMessageKind.Finish ||
      m.kind === ChatMessageKind.Media,
  );
  /** Only after real slides/media exist — not after clarifying alone. */
  const showOpenCanvas =
    Boolean(onOpenCanvas) && !working && !awaitingConsent && hasGeneratedOutput;

  return (
    <div
      className={
        seamless
          ? "scrollbar-none flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-3.5 pb-2 pt-10"
          : "scrollbar-none min-h-0 flex-1 overflow-y-auto px-3.5 pb-2"
      }
    >
      {empty ? (
        <div
          className={
            seamless
              ? "flex min-h-full flex-1 flex-col items-center justify-end gap-1.5 pb-4"
              : "flex min-h-full flex-col items-center justify-center gap-1.5 py-6"
          }
        >
          <GenerationEmptyCommands
            commands={emptyCommands}
            activeCommandId={activeCommandId}
            activeStyleName={activeStyleName}
            onPick={onPickCommand}
            onOpenStyles={onOpenAllStyles}
            labels={{
              tryCommands: labels.tryCommands,
              allStyles: labels.allStyles,
            }}
          />
        </div>
      ) : (
        <ul
          className={
            seamless
              ? "mt-auto flex flex-col gap-3 pt-4"
              : "flex flex-col gap-3 pt-1"
          }
        >
          {chatMessages.map((item, index) => {
            // Answer is already shown inside the expanded ClarifyingQuestion.
            if (item.kind === ChatMessageKind.ClarifyingAnswer) return null;

            if (
              item.kind === ChatMessageKind.Finish ||
              item.role === ChatMessageRole.System
            ) {
              return (
                <li key={item.id}>
                  <p className="rounded-md bg-emerald-500/10 px-3 py-2 text-[13px] leading-relaxed text-emerald-700 dark:text-emerald-300">
                    {item.content}
                  </p>
                </li>
              );
            }

            if (item.role === ChatMessageRole.User) {
              return (
                <li key={item.id} className="group ml-6 space-y-1 sm:ml-8">
                  <div className="rounded-md bg-muted/50 px-3.5 py-2.5 dark:bg-muted/35">
                    <p className="text-[13px] leading-relaxed text-foreground">
                      {item.content}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-7 rounded-md text-muted-foreground"
                      aria-label={labels.editMessage}
                      disabled={working}
                      onClick={() => void onEditMessage(item)}
                    >
                      <Pencil className="size-3.5 stroke-[1.5]" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-7 rounded-md text-muted-foreground hover:text-destructive"
                      aria-label={labels.deleteMessage}
                      disabled={working}
                      onClick={() => void onRemoveMessage(item.id, true)}
                    >
                      <Trash className="size-3.5 stroke-[1.5]" />
                    </Button>
                  </div>
                </li>
              );
            }

            if (item.role === ChatMessageRole.Generation) {
              const urls = item.previewUrls ?? [];
              return (
                <li key={item.id} className="space-y-2">
                  <p className="text-[13px] leading-relaxed text-foreground">
                    {item.content}
                  </p>
                  {urls.length > 0 ? (
                    <div
                      className={
                        urls.length === 1
                          ? "w-full max-w-[16rem]"
                          : "grid grid-cols-2 gap-2"
                      }
                    >
                      {urls.slice(0, 4).map((url, imageIndex) => (
                        <button
                          key={`${url}-${imageIndex}`}
                          type="button"
                          className="overflow-hidden rounded-md bg-muted/30 outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring/20"
                          onClick={() =>
                            onOpenGallery(urls, imageIndex, item.content)
                          }
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt=""
                            className="aspect-[4/5] w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  ) : null}
                </li>
              );
            }

            const options = freshSuggestions(item.suggestions, answers).map(
              (label, optionIndex) => ({
                id: `${item.id}-${optionIndex}`,
                label,
              }),
            );
            const folded = answerFromFollowUp(chatMessages, index);
            const isLiveQuestion =
              options.length > 0 &&
              !folded &&
              !working &&
              !awaitingConsent &&
              index === liveQuestionIndex;

            return (
              <li key={item.id} className="group space-y-1 pr-1">
                {options.length > 0 ? (
                  <ClarifyingQuestion
                    question={item.content}
                    options={options}
                    answer={folded}
                    allowOther
                    otherLabel={labels.somethingElse}
                    skippedText={labels.agentWillDecide}
                    onAnswer={
                      isLiveQuestion ? onAnswerClarifying : () => undefined
                    }
                    onSkip={isLiveQuestion ? onSkipToConsent : undefined}
                  />
                ) : (
                  <p className="text-[13px] leading-relaxed text-foreground">
                    {item.content}
                  </p>
                )}
                <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-7 rounded-md text-muted-foreground hover:text-destructive"
                    aria-label={labels.deleteMessage}
                    disabled={working}
                    onClick={() => void onRemoveMessage(item.id, true)}
                  >
                    <Trash className="size-3.5 stroke-[1.5]" />
                  </Button>
                </div>
              </li>
            );
          })}

          {traceStatus === "running" ||
          traceStatus === "cancelled" ||
          (traceStatus === "done" && traceSteps.length > 0) ? (
            <li>
              <ThinkingTrace
                steps={traceSteps}
                status={traceStatus}
                startedAt={traceStartedAt}
                label={outputting ? labels.outputting : labels.thinking}
                doneLabel={
                  traceStatus === "cancelled"
                    ? labels.cancelled
                    : labels.thoughtThrough
                }
                variant="steps"
                foldWhenDone={false}
              />
            </li>
          ) : null}

          {awaitingConsent && !working ? (
            <li>
              <div className="rounded-md bg-muted/40 p-3.5 dark:bg-muted/30">
                <p className="text-[14px] font-normal text-foreground">
                  {labels.consentTitle}
                </p>
                <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
                  {labels.consentBody}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    className="min-w-0 flex-1 gap-1.5"
                    disabled={!canConfirmGenerate}
                    onClick={onConfirmGenerate}
                  >
                    <Sparkles className="size-4 stroke-[1.5]" />
                    {labels.consentYes}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="min-w-0 flex-1"
                    onClick={onDismissConsent}
                  >
                    {labels.consentNo}
                  </Button>
                </div>
              </div>
            </li>
          ) : null}

          {showOpenCanvas ? (
            <li>
              <div className="flex flex-col gap-2 rounded-md bg-muted/40 p-3.5 dark:bg-muted/30">
                <p className="text-[13px] leading-snug text-muted-foreground">
                  {labels.openCanvasHint}
                </p>
                <Button
                  type="button"
                  size="sm"
                  className="w-full rounded-md"
                  onClick={onOpenCanvas}
                >
                  {labels.openCanvas}
                </Button>
              </div>
            </li>
          ) : null}
        </ul>
      )}
    </div>
  );
}