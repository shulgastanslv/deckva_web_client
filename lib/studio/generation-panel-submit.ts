import { toast } from "sonner";

import { type ChatSessionDto } from "@/actions/chat";
import { createPersonalStyle } from "@/actions/personal-styles";
import type { QuestionAnswer } from "@/components/clarifying-question";
import { formatBriefAnswer } from "@/lib/ai/chat-rules";
import {
  snapshotSelectedObject,
  withSelectedObjectPrompt,
} from "@/lib/infinity/selected-object";
import {
  isSkillCreatorCommand,
  resolveRunKind,
} from "@/lib/studio/chat-commands";
import {
  chatLocalAnswerId,
  chatLocalAssistantSkillId,
  chatLocalSkillId,
  chatLocalUserId,
  isLocalUserChatMessageId,
} from "@/lib/keys";
import { topicSeed } from "@/lib/studio/chat-message";
import { clipPipelineTopic } from "@/lib/studio/generation-pipeline";
import {
  composePanelPrompt,
  generationAnswers,
  hasGeneratedOutput,
} from "@/lib/studio/generation-panel-helpers";
import type { GenerationPanelSubmitHost } from "@/lib/studio/generation-panel-submit-host";
import { createGenerationPanelThread } from "@/lib/studio/generation-panel-thread";
import { parseSkillFromChat } from "@/lib/studio/parse-skill-from-chat";
import {
  clearPendingPublish,
  isPublishSkip,
  peekPublishChat,
  updatePublishChat,
} from "@/lib/studio/pending-publish";
import { publishDraftWork } from "@/lib/studio/publish-selection";
import { applySkillToTopic } from "@/lib/studio/skill-facts";
import { emitPublicFeed } from "@/store/events";
import {
  isNoBrandAnswer,
  parseSlidesCountAnswer,
  writeGenerationPrefs,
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
  const styleNameRef = host.styleNameRef;
  const pendingBriefTextRef = host.pendingBriefTextRef;
  const skipQuestionsOnceRef = host.skipQuestionsOnceRef;
  const pendingGenerateRef = host.pendingGenerateRef;
  const selectedNow = () =>
    host.manager ? snapshotSelectedObject(host.manager) : null;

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
      if (count != null) {
        slidesCountRef.current = count;
        host.setSlidesCount(count);
        writeGenerationPrefs({ slidesCount: count });
      }
      return;
    }
    if (key === "brand") {
      if (isNoBrandAnswer(label)) {
        sessionBrandRef.current = null;
        host.setSessionBrand(null);
        writeGenerationPrefs({ brandHandle: null });
        return;
      }
      const handle = label.trim().slice(0, 80);
      sessionBrandRef.current = handle;
      host.setSessionBrand(handle);
      writeGenerationPrefs({ brandHandle: handle });
    }
  };

  const runSkillCreator = async (text: string) => {
    host.setBusy(true);
    host.beginTrace([{ label: host.t("traceMedia"), status: "running" }]);
    try {
      const draft = parseSkillFromChat(text);
      const result = await createPersonalStyle({
        name: draft.name,
        description: draft.description,
        prompt: draft.prompt,
        kind: draft.kind,
        slidesCount: slidesCountRef.current,
        brandHandle: sessionBrandRef.current,
        favorite: false,
      });
      if (result.success === false) {
        host.endTrace("error");
        toast.error(result.error);
        return;
      }
      host.setPersonalStyles((prev) => [result.style, ...prev]);
      host.setChatMessages((prev) => [
        ...prev.filter((m) => !isLocalUserChatMessageId(m.id)),
        {
          id: chatLocalUserId(),
          role: ChatMessageRole.User,
          content: text,
        },
        {
          id: chatLocalSkillId(result.style.id),
          role: ChatMessageRole.Assistant,
          content: host.t("skillCreated", { name: result.style.name }),
        },
      ]);
      host.endTrace("done");
      toast.success(host.tCommands("created"));
    } catch (error) {
      host.endTrace("error");
      toast.error(error instanceof Error ? error.message : host.t("failed"));
    } finally {
      host.setBusy(false);
    }
  };

  const startCarouselOrMedia = async (text: string) => {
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
      await host.runMedia(text, runKind, sessionId, token);
      return;
    }
    pendingBriefTextRef.current = text;
    const skipOnce = skipQuestionsOnceRef.current;
    skipQuestionsOnceRef.current = false;
    if (host.thinking && !skipOnce) {
      await host.runAnalyze(
        text,
        host.activeSession?.id
          ? host.activeSession
          : ({ id: sessionId } as ChatSessionDto),
        [],
      );
      return;
    }
    if (skipOnce) {
      await host.runAnalyze(
        text,
        host.activeSession?.id
          ? host.activeSession
          : ({ id: sessionId } as ChatSessionDto),
        [],
        { skipQuestions: true },
      );
      return;
    }
    if (styleNameRef.current?.trim()) {
      pendingBriefTextRef.current = text;
      host.pendingGenerateRef.current = {
        text,
        answers: [],
        sessionId,
      };
      host.setAwaitingConsent(true);
      return;
    }
    const token = ++workTokenRef.current;
    await host.runGenerate(text, panelGenerationAnswers([]), sessionId, token);
  };

  let sendFollowUp: (text: string) => void = () => {};

  const askPublish = (content: string) => {
    host.setChatMessages((prev) => [
      ...prev,
      {
        id: chatLocalAssistantSkillId(),
        role: ChatMessageRole.Assistant,
        content,
      },
    ]);
  };

  const finishPublish = async (
    title: string,
    description: string,
    details: string,
  ) => {
    const pending = peekPublishChat();
    if (!pending) return;
    host.setBusy(true);
    try {
      const result = await publishDraftWork(pending.draft, {
        title: title.trim() || pending.draft.defaultTitle,
        description,
        details,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      if (pending.draft.layout === "carousel") {
        const { useInfinityStore } = await import("@/store/useInfinityStore");
        useInfinityStore.getState().setPublic(true);
      }
      const { syncPublishMarks } = await import("@/lib/studio/publish-marks");
      syncPublishMarks(pending.draft.items.map((item) => item.objectId));
      emitPublicFeed();
      const canvasId = pending.draft.canvasId;
      const doc =
        host.manager?.snapshot() ??
        (await import("@/store/useInfinityStore")).useInfinityStore.getState()
          .document;
      if (canvasId && doc) {
        const { carouselPublishSignature, writePublishedCarouselSignature } =
          await import("@/lib/studio/carousel-publish-sync");
        writePublishedCarouselSignature(
          canvasId,
          carouselPublishSignature(doc),
        );
      }
      const doneKey = pending.draft.existingId ? "publishUpdated" : "publishDone";
      const doneTitle = title.trim() || pending.draft.defaultTitle;
      askPublish(host.t(doneKey, { title: doneTitle }));
      toast.success(host.t(doneKey, { title: doneTitle }));
      clearPendingPublish();
    } finally {
      host.setBusy(false);
    }
  };

  const consumePublishAnswer = async (raw: string) => {
    const pending = peekPublishChat();
    if (!pending) return false;
    host.setChatMessages((prev) => [
      ...prev.filter((m) => !isLocalUserChatMessageId(m.id)),
      {
        id: chatLocalUserId(),
        role: ChatMessageRole.User,
        content: raw,
        createdAt: new Date().toISOString(),
      },
    ]);
    host.setTopic("");
    if (pending.step === "title") {
      const title = raw.trim() || pending.draft.defaultTitle;
      updatePublishChat({ title, step: "description" });
      askPublish(host.t("publishAskDescription"));
      return true;
    }
    if (pending.step === "description") {
      const description = isPublishSkip(raw)
        ? pending.draft.existingId
          ? pending.description
          : ""
        : raw.trim();
      updatePublishChat({ description, step: "details" });
      askPublish(host.t("publishAskDetails"));
      return true;
    }
    const details = isPublishSkip(raw)
      ? pending.draft.existingId
        ? pending.details
        : ""
      : raw.trim();
    updatePublishChat({ details });
    await finishPublish(pending.title, pending.description, details);
    return true;
  };

  const submit = async (override?: string) => {
    if (host.slashMenuOpen && override == null) return;
    const raw = (override ?? host.topic).trim();
    if (host.busy || host.isGenerating) return;
    if (peekPublishChat()) {
      if (raw.length < 1) return;
      await consumePublishAnswer(raw);
      return;
    }
    if (raw.length < 2) {
      const existing = clipPipelineTopic(
        topicSeed(pendingBriefTextRef.current, host.chatMessages, ""),
      );
      if (existing.length >= 2) return;
      toast.error(
        host.tHas("topicRequired") ? host.t("topicRequired") : host.t("failed"),
      );
      return;
    }
    const text = withSelectedObjectPrompt(
      composePanelPrompt(raw, host.activeCommand),
      selectedNow(),
    );
    host.setAnswers([]);
    host.setBriefField(null);
    host.setAwaitingConsent(false);

    if (isSkillCreatorCommand(host.activeCommand)) {
      host.setTopic("");
      await runSkillCreator(text);
      return;
    }

    const runKind = resolveRunKind(host.activeCommand);
    if (runKind === RunKind.Image || runKind === RunKind.Video) {
      host.setTopic("");
      await startCarouselOrMedia(text);
      return;
    }

    host.setTopic("");
    if (selectedNow() && hasGeneratedOutput(host.chatMessages)) {
      sendFollowUp(raw);
      return;
    }
    await startCarouselOrMedia(text);
  };

  const confirmGenerate = () => {
    const pending = pendingGenerateRef.current;
    const seed = clipPipelineTopic(
      topicSeed(
        pending?.text || pendingBriefTextRef.current || host.topic,
        host.chatMessages,
        "",
      ),
    );
    const sessionId = pending?.sessionId ?? host.activeSession?.id;
    if (!sessionId || seed.length < 2) return;
    const withTemplate = applySkillToTopic(seed, host.activeCommand);
    const text = withSelectedObjectPrompt(withTemplate, selectedNow());
    host.setAwaitingConsent(false);
    pendingGenerateRef.current = null;
    const token = ++workTokenRef.current;
    void host.runGenerate(
      text,
      panelGenerationAnswers(pending?.answers ?? host.answers),
      sessionId,
      token,
      pending?.replaceLastGeneration ?? false,
    );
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
    if (styleNameRef.current?.trim()) {
      host.pendingGenerateRef.current = {
        text: seed,
        answers: nextAnswers,
        sessionId,
      };
      host.setAwaitingConsent(true);
      return;
    }
    host.setAwaitingConsent(false);
    const token = ++workTokenRef.current;
    void host.runGenerate(
      applySkillToTopic(seed, host.activeCommand),
      panelGenerationAnswers(nextAnswers),
      sessionId,
      token,
    );
  };

  const answerClarifying = (answer: QuestionAnswer) => {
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
    host.setAwaitingConsent(false);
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

  const thread = createGenerationPanelThread(host, {
    selectedNow,
    panelGenerationAnswers,
    submit,
    runSkillCreator,
  });
  sendFollowUp = thread.sendFollowUp;

  return {
    selectedNow,
    generationAnswers: panelGenerationAnswers,
    runSkillCreator,
    startCarouselOrMedia,
    submit,
    confirmGenerate,
    skipClarifying,
    answerClarifying,
    removeMessage: thread.removeMessage,
    editMessage: thread.editMessage,
    regenerateMessage: thread.regenerateMessage,
    sendFollowUp: thread.sendFollowUp,
    saveBriefAsSkill: thread.saveBriefAsSkill,
  };
}
