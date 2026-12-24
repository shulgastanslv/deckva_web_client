import { toast } from "sonner";

import { deleteChatMessage } from "@/actions/chat";
import {
  chatLocalUserId,
  isLocalChatMessageId,
} from "@/lib/keys";
import { topicSeed, type LocalChatMessage } from "@/lib/studio/chat-message";
import { lastUserPrompt } from "@/lib/studio/generation-panel-helpers";
import type { GenerationPanelSubmitHost } from "@/lib/studio/generation-panel-submit-host";
import {
  ChatMessageKind,
  ChatMessageRole,
} from "@/lib/studio/chat-types";
import {
  followUpScope,
  topicForFrameIds,
} from "@/lib/studio/generation-intent";

export function createGenerationPanelThread(
  host: GenerationPanelSubmitHost,
  helpers: {
    panelGenerationAnswers: (base: string[]) => string[];
    start: (text: string) => Promise<void>;
  },
) {
  const removeMessage = async (messageId: string, andAfter: boolean) => {
    const localOnly = isLocalChatMessageId(messageId);
    if (!localOnly) {
      const result = await deleteChatMessage({ messageId, andAfter });
      if (result.success === false) {
        toast.error(result.error);
        return false;
      }
    }
    host.setChatMessages((prev) => {
      const index = prev.findIndex((m) => m.id === messageId);
      if (index < 0) return prev;
      return andAfter
        ? prev.slice(0, index)
        : prev.filter((m) => m.id !== messageId);
    });
    return true;
  };

  const editMessage = async (item: LocalChatMessage) => {
    host.setBriefField(null);
    if (item.role === ChatMessageRole.User) {
      host.pendingEditRef.current = { kind: "topic" };
      host.setTopic(item.content);
      return;
    }
    const index = host.chatMessages.findIndex((message) => message.id === item.id);
    const isBrief =
      item.role === ChatMessageRole.Assistant &&
      (item.suggestions?.length ?? 0) > 0;
    if (isBrief && index >= 0) {
      const answer = host.chatMessages[index + 1];
      if (answer?.kind === ChatMessageKind.ClarifyingAnswer) {
        host.pendingEditRef.current = { kind: "answer", answerId: answer.id };
        host.setTopic(answer.content);
        return;
      }
      host.pendingEditRef.current = { kind: "skip", questionId: item.id };
      host.setTopic("");
      return;
    }
    const prompt = lastUserPrompt(item, host.chatMessages);
    host.pendingEditRef.current = { kind: "topic" };
    host.setTopic(prompt);
  };

  const regenerateMessage = (item: LocalChatMessage) => {
    const prompt = lastUserPrompt(item, host.chatMessages);
    if (prompt.trim().length < 2 || host.busy || host.isGenerating) return;
    const sessionId = host.activeSession?.id;
    if (!sessionId) {
      void helpers.start(prompt);
      return;
    }
    const run = () => {
      host.setChatMessages((prev) => [
        ...prev,
        {
          id: chatLocalUserId(),
          role: ChatMessageRole.User,
          content: host.t("regenerateNow"),
          createdAt: new Date().toISOString(),
        },
      ]);
      const token = ++host.workTokenRef.current;
      const scope = host.manager ? followUpScope(host.manager) : null;
      const frameIds = scope?.frameIds ?? [];
      void host.runGenerate(
        prompt,
        helpers.panelGenerationAnswers(host.answers),
        sessionId,
        token,
        frameIds.length === 0,
        frameIds,
        scope?.objectIds ?? [],
        scope?.brief || null,
      );
    };
    run();
  };

  const sendFollowUp = (text: string) => {
    const next = text.trim();
    if (next.length < 2 || host.busy || host.isGenerating) return;
    const scope = host.manager ? followUpScope(host.manager) : null;
    const frameIds = scope?.frameIds ?? [];
    const seed =
      (host.manager
        ? topicForFrameIds(host.manager, frameIds, host.chatMessages)
        : "") ||
      topicSeed(host.pendingBriefTextRef.current, host.chatMessages, "");
    const sessionId = host.activeSession?.id;
    if (!sessionId || seed.length < 2) {
      void helpers.start(next);
      return;
    }
    const kept = host.answers.filter(
      (answer) => !/^(refine|revise)\s*=/i.test(answer.trim()),
    );
    const nextAnswers = [
      ...kept,
      `refine=${next}`.slice(0, 240),
      `revise=${Date.now().toString(36)}`,
    ];
    const run = () => {
      host.setAnswers(nextAnswers);
      host.setChatMessages((prev) => [
        ...prev,
        {
          id: chatLocalUserId(),
          role: ChatMessageRole.User,
          content: next,
          createdAt: new Date().toISOString(),
        },
      ]);
      const token = ++host.workTokenRef.current;
      void host.runGenerate(
        seed,
        helpers.panelGenerationAnswers(nextAnswers),
        sessionId,
        token,
        frameIds.length === 0,
        frameIds,
        scope?.objectIds ?? [],
        scope?.brief || null,
      );
    };
    run();
  };

  return {
    removeMessage,
    editMessage,
    regenerateMessage,
    sendFollowUp,
  };
}
