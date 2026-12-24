import { toast } from "sonner";

import { type ChatSessionDto } from "@/actions/chat";
import type { QuestionAnswer } from "@/components/clarifying-question";
import { formatBriefAnswer } from "@/lib/ai/chat-rules";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import {
  isExplicitNewCarouselRequest,
  isRevisionRequest,
} from "@/lib/studio/generation-intent";
import {
  resolveAgentFormat,
  resolveRunKind,
} from "@/lib/studio/chat-commands";
import {
  chatLocalAnswerId,
  chatLocalUserId,
  isLocalUserChatMessageId,
} from "@/lib/keys";
import { lastLiveQuestionIndex, topicSeed } from "@/lib/studio/chat-message";
import { clipPipelineTopic } from "@/lib/studio/generation-pipeline";
import {
  generationAnswers,
  hasGeneratedOutput,
} from "@/lib/studio/generation-panel-helpers";
import type { GenerationPanelSubmitHost } from "@/lib/studio/generation-panel-submit-host";
import { createGenerationPanelThread } from "@/lib/studio/generation-panel-thread";
import {
  isNoBrandAnswer,
  parseSlidesCountAnswer,
} from "@/lib/studio/generation-prefs";
import {
  ChatMessageKind,
  ChatMessageRole,
  RunKind,
} from "@/lib/studio/chat-types";

export type { GenerationPanelSubmitHost } from "@/lib/studio/generation-panel-submit-host";

export function useGenerationPanelSubmit(host: GenerationPanelSubmitHost) {
  const workTokenRef = host.workTokenRef;
  const slidesCountRef = host.slidesCountRef;
  const sessionBrandRef = host.sessionBrandRef;
  const pendingBriefTextRef = host.pendingBriefTextRef;
  const pendingEditRef = host.pendingEditRef;
  const skipQuestionsOnceRef = host.skipQuestionsOnceRef;
  const panelGenerationAnswers = (base: string[]) =>
    generationAnswers(
      base,
      slidesCountRef.current,
      sessionBrandRef.current,
    );

  const applyBriefAnswerSideEffects = (field: string | null, label: string) => {
    const key = field?.trim().toLowerCase() ?? "";
    if (key === "slides_count" || key === "slides-count") {
      const count = parseSlidesCountAnswer(label);
      if (count != null) host.updateSlidesPref(count);
      return;
    }
    if (key === "brand") {
      host.updateBrandPref(isNoBrandAnswer(label) ? null : label);
    }
  };

  const startCarouselOrMedia = async (text: string) => {
    host.formatRef.current = resolveAgentFormat(host.activeCommand);
    const skipOnce = skipQuestionsOnceRef.current;
    skipQuestionsOnceRef.current = false;
    host.setChatMessages((prev) => [
      ...prev.filter((m) => !isLocalUserChatMessageId(m.id)),
      {
        id: chatLocalUserId(),
        role: ChatMessageRole.User,
        content: text,
        createdAt: new Date().toISOString(),
      },
    ]);
    const sessionId = await host.ensureSession(host.activeSession);
    if (!sessionId) return;
    const runKind = resolveRunKind(host.activeCommand);
    if (runKind === RunKind.Image || runKind === RunKind.Video) {
      const token = ++workTokenRef.current;
      await host.runGenerate(text, panelGenerationAnswers([]), sessionId, token);
      return;
    }
    pendingBriefTextRef.current = text;
    if (host.thinking || skipOnce) {
      await host.runAnalyze(
        text,
        host.activeSession?.id
          ? host.activeSession
          : ({ id: sessionId } as ChatSessionDto),
        [],
        { skipQuestions: skipOnce },
      );
      return;
    }
    const token = ++workTokenRef.current;
    await host.runGenerate(text, panelGenerationAnswers([]), sessionId, token);
  };

  const thread = createGenerationPanelThread(host, {
    panelGenerationAnswers,
    start: startCarouselOrMedia,
  });

  const submit = async (override?: string) => {
    if (host.slashMenuOpen && override == null) return;
    const raw = (override ?? host.topic).trim();
    if (host.busy || host.isGenerating) return;
    if (raw.length < 2) {
      if (pendingEditRef.current?.kind === "skip") {
        pendingEditRef.current = null;
        host.setTopic("");
        return;
      }
      const existing = clipPipelineTopic(
        topicSeed(pendingBriefTextRef.current, host.chatMessages, ""),
      );
      if (existing.length >= 2) return;
      toast.error(host.t("topicRequired"));
      return;
    }
    const text = clipPipelineTopic(raw);
    const pendingEdit = pendingEditRef.current;
    pendingEditRef.current = null;
    if (pendingEdit) {
      host.setTopic("");
      host.setBriefField(null);
      const sessionId = await host.ensureSession(host.activeSession);
      if (!sessionId) return;
      const topic =
        pendingEdit.kind === "topic"
          ? raw
          : clipPipelineTopic(
              topicSeed(pendingBriefTextRef.current, host.chatMessages, raw),
            );
      const priorAnswers = host.chatMessages
        .filter((message) => message.kind === ChatMessageKind.ClarifyingAnswer)
        .map((message) =>
          pendingEdit.kind === "answer" && message.id === pendingEdit.answerId
            ? raw
            : message.content,
        );
      const answers =
        pendingEdit.kind === "answer"
          ? priorAnswers
          : pendingEdit.kind === "skip"
            ? [...priorAnswers, raw]
            : [];
      pendingBriefTextRef.current = topic;
      host.setAnswers(answers);
      host.setChatMessages((prev) => [
        ...prev,
        {
          id: chatLocalUserId(),
          role: ChatMessageRole.User,
          content: raw,
          createdAt: new Date().toISOString(),
        },
      ]);
      const token = ++workTokenRef.current;
      await host.runGenerate(
        topic,
        panelGenerationAnswers(answers),
        sessionId,
        token,
        false,
      );
      return;
    }
    host.setAnswers([]);
    host.setBriefField(null);

    const runKind = resolveRunKind(host.activeCommand);
    if (runKind === RunKind.Image || runKind === RunKind.Video) {
      host.setTopic("");
      await startCarouselOrMedia(text);
      return;
    }

    host.setTopic("");
    const canvasHasCarousel = Boolean(
      host.manager?.getObjects().some((obj) => isInfinityFrame(obj)),
    );
    const hasSelection = Boolean(
      host.manager && host.manager.getActiveObjects().length > 0,
    );
    const revising =
      hasGeneratedOutput(host.chatMessages) &&
      lastLiveQuestionIndex(host.chatMessages) < 0 &&
      canvasHasCarousel &&
      (hasSelection
        ? !isExplicitNewCarouselRequest(raw)
        : isRevisionRequest(raw));
    if (revising) {
      thread.sendFollowUp(raw);
      return;
    }
    await startCarouselOrMedia(text);
  };

  const skipClarifying = (nextAnswers = host.answers) => {
    if (host.busy || host.isGenerating) return;
    const seed = clipPipelineTopic(
      topicSeed(
        pendingBriefTextRef.current || host.topic,
        host.chatMessages,
        "",
      ),
    );
    const sessionId = host.activeSession?.id;
    if (!sessionId || seed.length < 2) return;
    host.setBriefField(null);
    const token = ++workTokenRef.current;
    void host.runGenerate(
      seed,
      panelGenerationAnswers(nextAnswers),
      sessionId,
      token,
    );
  };

  const answerClarifying = (answer: QuestionAnswer) => {
    if (lastLiveQuestionIndex(host.chatMessages) < 0) return;
    const label = [
      ...answer.labels.map((l) => l.trim()).filter(Boolean),
      ...(answer.other?.trim() ? [answer.other.trim()] : []),
    ][0];
    if (!label) return;
    applyBriefAnswerSideEffects(host.briefField, label);
    const formatted = formatBriefAnswer(host.briefField, label);
    const next = host.answers.includes(formatted)
      ? host.answers
      : [...host.answers, formatted];
    host.setAnswers(next);
    const seed = clipPipelineTopic(
      topicSeed(
        pendingBriefTextRef.current || host.topic,
        host.chatMessages,
        label,
      ),
    );
    if (!host.thinking) {
      host.setChatMessages((prev) => [
        ...prev,
        {
          id: chatLocalAnswerId(),
          role: ChatMessageRole.User,
          kind: ChatMessageKind.ClarifyingAnswer,
          content: label,
          createdAt: new Date().toISOString(),
        },
      ]);
      skipClarifying(next);
      return;
    }
    void host.runAnalyze(seed, host.activeSession, next, {
      userContent: label,
      clarifyingAnswer: true,
    });
  };

  return {
    submit,
    skipClarifying,
    answerClarifying,
    ...thread,
  };
}
