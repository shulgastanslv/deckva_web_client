"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "next-intl";

import {
  ClarifyingQuestion,
  type QuestionAnswer,
} from "@/components/clarifying-question";
import {
  ChatMessageBody,
  chatDateKey,
  formatChatDate,
} from "@/components/infinity/chat-message-body";
import { ChatMessageToolbar } from "@/components/infinity/chat-message-toolbar";
import { GenerationDataPanel } from "@/components/infinity/generation-data-panel";
import { PublishCarouselChat } from "@/components/infinity/publish-carousel-chat";
import { usePublishChat } from "@/hooks/use-publish-chat";
import { ChatSlideCarousel } from "@/components/infinity/chat-slide-carousel";
import { GenerationEmptyCommands } from "@/components/infinity/generation-empty-commands";
import { GenerationResultCard } from "@/components/infinity/generation-result-card";
import {
  formatAspectClass,
  formatPlacesOnCanvas,
  formatShowsSlideSkeletons,
  parseAgentFormat,
} from "@/lib/ai/formats";
import {
  ThinkingTrace,
  type ThinkingStatus,
  type ThinkingStep,
} from "@/components/thinking-trace";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import {
  answerFromFollowUp,
  briefClosedAfter,
  freshSuggestions,
  lastLiveQuestionIndex,
  type LocalChatMessage,
} from "@/lib/studio/chat-message";
import {
  ChatMessageKind,
  ChatMessageRole,
} from "@/lib/studio/chat-types";
import { useInfinityStore } from "@/store/useInfinityStore";

export function GenerationChatThread({
  chatMessages,
  working,
  publishBusy = false,
  traceStatus,
  traceSteps,
  traceStartedAt,
  outputting,
  awaitingConsent,
  answers,
  emptyCommands,
  activeCommandId,
  activeStyleName,
  skillId,
  slidesCount,
  brandHandle,
  onSkillChange,
  onStyleChange,
  onSlidesChange,
  onBrandChange,
  styleFallback,
  localizeStyle,
  publishStyles,
  followUps,
  onPickCommand,
  onEditMessage,
  onRegenerateMessage,
  onFollowUp,
  onOpenGallery,
  onAnswerClarifying,
  onSkipToConsent,
  onConfirmGenerate,
  onDismissConsent,
  onSaveAsSkill,
  canConfirmGenerate,
  onOpenCanvas,
  seamless = false,
  labels,
}: {
  chatMessages: LocalChatMessage[];
  working: boolean;
  publishBusy?: boolean;
  traceStatus: ThinkingStatus;
  traceSteps: ThinkingStep[];
  traceStartedAt: number | undefined;
  outputting: boolean;
  awaitingConsent: boolean;
  answers: string[];
  emptyCommands: ChatCommand[];
  activeCommandId?: string | null;
  activeStyleName?: string | null;
  skillId: string | null;
  slidesCount: number;
  brandHandle: string | null;
  onSkillChange: (skillId: string | null) => void;
  onStyleChange: (styleName: string | null) => void;
  onSlidesChange: (count: number) => void;
  onBrandChange: (handle: string | null) => void;
  styleFallback: string;
  localizeStyle: (name: string) => string;
  publishStyles: { name: string }[];
  followUps: string[];
  onPickCommand: (command: ChatCommand) => void;
  onEditMessage: (item: LocalChatMessage) => void;
  onRegenerateMessage: (item: LocalChatMessage) => void;
  onFollowUp: (text: string) => void;
  onOpenGallery: (urls: string[], index: number, title: string) => void;
  onAnswerClarifying: (answer: QuestionAnswer) => void;
  onSkipToConsent: () => void;
  onConfirmGenerate: () => void;
  onDismissConsent: () => void;
  onSaveAsSkill?: () => void;
  canConfirmGenerate: boolean;
  onOpenCanvas?: (item: LocalChatMessage) => void;
  /** Fullscreen chat: stick messages to the bottom, softer padding. */
  seamless?: boolean;
  labels: {
    thinking: string;
    outputting: string;
    cancelled: string;
    thoughtThrough: string;
    traceGenerate: string;
    editMessage: string;
    regenerateMessage: string;
    copyMessage: string;
    thumbsUp: string;
    thumbsDown: string;
    somethingElse: string;
    agentWillDecide: string;
    skipGenerate: string;
    consentTitle: string;
    consentBody: string;
    consentYes: string;
    consentNo: string;
    saveAsSkill: string;
    dataTitle: string;
    dataSkill: string;
    dataSkillNone: string;
    dataSlides: string;
    dataBrand: string;
    dataBrandNone: string;
    dataBrandPlaceholder: string;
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
    tryCommands: string;
    allStyles: string;
    openCanvas: string;
    resultIntroCarousel: string;
    resultIntroImage: string;
    resultIntroVideo: string;
    resultIntroPresentation: string;
    resultIntroAd: string;
    resultIntroReel: string;
    resultIntroText: string;
    resultBodyCarousel: string;
    resultBodyImage: string;
    resultBodyVideo: string;
    resultBodyPresentation: string;
    resultBodyAd: string;
    resultBodyReel: string;
    resultBodyText: string;
    foundImages: string;
    finishedCarousel: string;
    generatingSlide: string;
  };
}) {
  const locale = useLocale();
  const hostRef = useRef<HTMLDivElement>(null);
  const publishChat = usePublishChat();
  const busyMode = useInfinityStore((s) => s.busyMode);
  const busyFormat = useInfinityStore((s) => s.busyFormat);
  const busyAppendCount = useInfinityStore((s) => s.busyAppendCount);
  const busyFrameCount = useInfinityStore((s) => s.busyFrameIds.length);
  const generatingFormat = parseAgentFormat(busyFormat);
  const generatingSlides =
    (working &&
      busyMode !== "analyze" &&
      (formatShowsSlideSkeletons(generatingFormat) ||
        (!busyFormat &&
          (busyMode === "carousel" ||
            busyMode === "image" ||
            busyMode === "video")))) ||
    (publishBusy &&
      (!publishChat || publishChat.draft.layout === "carousel"));
  const generatingCount =
    busyFrameCount || busyAppendCount || slidesCount || 1;
  const generatingAspect = formatAspectClass(
    generatingFormat === "auto" ? "carousel" : generatingFormat,
  );
  const locked = working || publishBusy;
  const empty =
    chatMessages.length === 0 &&
    !locked &&
    traceSteps.length === 0 &&
    !publishChat;
  const liveQuestionIndex = lastLiveQuestionIndex(chatMessages);
  const hasGeneratedOutput = chatMessages.some(
    (m) =>
      m.role === ChatMessageRole.Generation ||
      m.kind === ChatMessageKind.Finish ||
      m.kind === ChatMessageKind.Media,
  );
  /** Only after real slides/media exist — not after clarifying alone. */
  const showOpenCanvas =
    Boolean(onOpenCanvas) && !locked && !awaitingConsent && hasGeneratedOutput;

  const toolbarLabels = {
    edit: labels.editMessage,
    regenerate: labels.regenerateMessage,
    copy: labels.copyMessage,
    thumbsUp: labels.thumbsUp,
    thumbsDown: labels.thumbsDown,
  };

  const copyText = (value: string) => {
    const text = value.trim();
    if (!text || typeof navigator === "undefined") return;
    void navigator.clipboard.writeText(text);
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const prompt = host.querySelector<HTMLElement>("[data-chat-focus='true']");
    const target =
      prompt ?? host.querySelector<HTMLElement>("li:last-of-type");
    if (target) {
      target.scrollIntoView({ block: "nearest", inline: "nearest" });
      return;
    }
    host.scrollTop = host.scrollHeight;
  }, [
    awaitingConsent,
    chatMessages.length,
    liveQuestionIndex,
    traceSteps.length,
    working,
    publishBusy,
    generatingSlides,
  ]);

  return (
    <div
      ref={hostRef}
      className={
        seamless
          ? "scrollbar-none flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pb-4 pt-12 sm:px-5"
          : "scrollbar-none min-h-0 flex-1 overflow-y-auto px-4 pb-3"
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
            onPick={onPickCommand}
          />
        </div>
      ) : (
        <ul
          className={
            seamless
              ? "mt-auto flex flex-col gap-6 pt-4"
              : "flex flex-col gap-6 pt-2"
          }
        >
          {chatMessages.map((item, index) => {
            // Answer is already shown inside the expanded ClarifyingQuestion.
            if (item.kind === ChatMessageKind.ClarifyingAnswer) return null;
            if (item.kind === ChatMessageKind.Finish) return null;

            const dateKey = chatDateKey(item.createdAt);
            const prevVisible = chatMessages
              .slice(0, index)
              .reverse()
              .find(
                (msg) =>
                  msg.kind !== ChatMessageKind.ClarifyingAnswer &&
                  msg.kind !== ChatMessageKind.Finish,
              );
            const showDate =
              !prevVisible || chatDateKey(prevVisible.createdAt) !== dateKey;
            const date = showDate
              ? formatChatDate(item.createdAt, locale)
              : "";

            if (
              item.role === ChatMessageRole.Generation ||
              item.kind === ChatMessageKind.Media
            ) {
              return (
                <li key={item.id}>
                  <GenerationResultCard
                    item={item}
                    locale={locale}
                    showDate={showDate}
                    styleLabel={
                      item.styleName
                        ? localizeStyle(item.styleName)
                        : styleFallback
                    }
                    followUps={followUps}
                    working={locked}
                    onOpenGallery={onOpenGallery}
                    onFollowUp={onFollowUp}
                    onOpenCanvas={
                      showOpenCanvas &&
                      onOpenCanvas &&
                      formatPlacesOnCanvas(parseAgentFormat(item.format))
                        ? () => onOpenCanvas(item)
                        : undefined
                    }
                    labels={{
                      introCarousel: labels.resultIntroCarousel,
                      introImage: labels.resultIntroImage,
                      introVideo: labels.resultIntroVideo,
                      introPresentation: labels.resultIntroPresentation,
                      introAd: labels.resultIntroAd,
                      introReel: labels.resultIntroReel,
                      introText: labels.resultIntroText,
                      bodyCarousel: labels.resultBodyCarousel,
                      bodyImage: labels.resultBodyImage,
                      bodyVideo: labels.resultBodyVideo,
                      bodyPresentation: labels.resultBodyPresentation,
                      bodyAd: labels.resultBodyAd,
                      bodyReel: labels.resultBodyReel,
                      bodyText: labels.resultBodyText,
                      foundImages: labels.foundImages,
                      finishedCarousel: labels.finishedCarousel,
                      openCanvas: labels.openCanvas,
                      edit: labels.editMessage,
                      regenerate: labels.regenerateMessage,
                      copy: labels.copyMessage,
                      thumbsUp: labels.thumbsUp,
                      thumbsDown: labels.thumbsDown,
                    }}
                  />
                </li>
              );
            }

            if (item.role === ChatMessageRole.System) {
              const focusPrompt = index === chatMessages.length - 1;
              return (
                <li
                  key={item.id}
                  className="outline-none"
                  data-chat-focus={focusPrompt ? "true" : undefined}
                  tabIndex={focusPrompt ? -1 : undefined}
                >
                  {date ? (
                    <p className="mb-2 text-[12px] leading-none text-muted-foreground">
                      {date}
                    </p>
                  ) : null}
                  <p className="text-[16px] leading-[1.55] text-foreground">
                    {item.content}
                  </p>
                  <ChatMessageToolbar
                    disabled={locked}
                    onEdit={() => onEditMessage(item)}
                    onRefresh={() => onRegenerateMessage(item)}
                    onCopy={() => copyText(item.content)}
                    labels={toolbarLabels}
                  />
                </li>
              );
            }

            if (item.role === ChatMessageRole.User) {
              return (
                <li key={item.id}>
                  {date ? (
                    <p className="mb-2 text-[12px] leading-none text-muted-foreground">
                      {date}
                    </p>
                  ) : null}
                  <p className="whitespace-pre-wrap text-[16px] leading-[1.55] text-foreground">
                    {item.content}
                  </p>
                  <ChatMessageToolbar
                    disabled={locked}
                    onEdit={() => onEditMessage(item)}
                    onRefresh={() => onRegenerateMessage(item)}
                    onCopy={() => copyText(item.content)}
                    labels={toolbarLabels}
                  />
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
            const closed = briefClosedAfter(chatMessages, index);
            const isLiveQuestion =
              options.length > 0 &&
              !folded &&
              !closed &&
              !locked &&
              !awaitingConsent &&
              index === liveQuestionIndex;

            const focusPrompt =
              isLiveQuestion ||
              (options.length === 0 && index === chatMessages.length - 1);

            return (
              <li
                key={item.id}
                className="space-y-2 outline-none"
                data-chat-focus={focusPrompt ? "true" : undefined}
                tabIndex={focusPrompt ? -1 : undefined}
              >
                {date ? (
                  <p className="text-[12px] leading-none text-muted-foreground">
                    {date}
                  </p>
                ) : null}
                {options.length > 0 ? (
                  <ClarifyingQuestion
                    question={item.content}
                    options={options}
                    answer={folded}
                    skipped={!folded && closed}
                    allowOther
                    otherLabel={labels.somethingElse}
                    skippedText={labels.agentWillDecide}
                    skipLabel={labels.skipGenerate}
                    onAnswer={
                      isLiveQuestion ? onAnswerClarifying : () => undefined
                    }
                    onSkip={isLiveQuestion ? onSkipToConsent : undefined}
                  />
                ) : (
                  <ChatMessageBody content={item.content} />
                )}
                <ChatMessageToolbar
                  disabled={locked}
                  onEdit={() => onEditMessage(item)}
                  onRefresh={() => onRegenerateMessage(item)}
                  onCopy={() =>
                    copyText(folded?.labels.join(", ") || item.content)
                  }
                  labels={toolbarLabels}
                />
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

          {generatingSlides ? (
            <li>
              <ChatSlideCarousel
                urls={[]}
                slideCount={generatingCount}
                generating
                generatingLabel={labels.generatingSlide}
                aspectClass={generatingAspect}
              />
            </li>
          ) : null}

          <PublishCarouselChat
            styles={publishStyles}
            localizeStyle={localizeStyle}
            copyLabel={labels.copyMessage}
            toolbarLabels={toolbarLabels}
          />

          {awaitingConsent && !locked ? (
            <li data-chat-focus="true" tabIndex={-1} className="outline-none">
              <GenerationDataPanel
                skillId={skillId}
                styleName={activeStyleName ?? null}
                slidesCount={slidesCount}
                brandHandle={brandHandle}
                canConfirm={canConfirmGenerate}
                localizeStyle={localizeStyle}
                onSkillChange={onSkillChange}
                onStyleChange={onStyleChange}
                onSlidesChange={onSlidesChange}
                onBrandChange={onBrandChange}
                onConfirm={onConfirmGenerate}
                onDismiss={onDismissConsent}
                onSaveAsSkill={onSaveAsSkill}
                labels={{
                  title: labels.dataTitle,
                  skill: labels.dataSkill,
                  skillNone: labels.dataSkillNone,
                  slides: labels.dataSlides,
                  brand: labels.dataBrand,
                  brandNone: labels.dataBrandNone,
                  brandPlaceholder: labels.dataBrandPlaceholder,
                  confirm: labels.consentYes,
                  dismiss: labels.consentNo,
                  saveAsSkill: labels.saveAsSkill,
                  askUseStyle: labels.askUseStyle,
                  askStyle: labels.askStyle,
                  askSlides: labels.askSlides,
                  askBrandNeed: labels.askBrandNeed,
                  askBrand: labels.askBrand,
                  brandNeedYes: labels.brandNeedYes,
                  brandNeedNo: labels.brandNeedNo,
                  useStyleYes: labels.useStyleYes,
                  useStyleAuto: labels.useStyleAuto,
                  useStyleKeep: labels.useStyleKeep,
                  styleAuto: labels.styleAuto,
                  somethingElse: labels.somethingElse,
                  agentWillDecide: labels.agentWillDecide,
                }}
              />
            </li>
          ) : null}
        </ul>
      )}
    </div>
  );
}
