import {
  createChatSession,
  listChatSessions,
  type ChatSessionDto,
} from "@/actions/chat";
import {
  analyzeChatTopic,
  generateChatCarousel,
  generateChatMedia,
  pollChatMediaVideo,
} from "@/actions/chat-generate";
import { parseAgentFormat } from "@/lib/ai/formats";
import { playSound } from "@/components/effects/ui-sounds";
import { emitGenerationCompleted } from "@/store/events";
import type { ThinkingStatus, ThinkingStep } from "@/components/thinking-trace";
import type { InfinityManager } from "@/lib/infinity/manager";
import { normalizeBriefAnswers } from "@/lib/ai/chat-rules";
import { stripSelectedObjectHint } from "@/lib/infinity/selected-object";
import type { InfinityDocument } from "@/lib/infinity/types";
import {
  clipPipelineTopic,
  generateRequestStamp,
  pipelineRequestId,
} from "@/lib/studio/generation-pipeline";
import { lastGenerationFrameIds } from "@/lib/infinity/merge-generated-frames";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { styleForFrameIds } from "@/lib/studio/generation-intent";
import {
  restoreCanvasTarget,
  snapshotCanvasTarget,
} from "@/lib/infinity/selected-object";
import {
  dtoToLocal,
  mergeAnalyzeMessages,
  type LocalChatMessage,
} from "@/lib/studio/chat-message";
import {
  chatUserMessageId,
  isLocalUserChatMessageId,
} from "@/lib/keys";
import {
  ChatMessageKind,
  ChatMessageRole,
  isVideoDoneStatus,
  MediaKind,
} from "@/lib/studio/chat-types";
import { useInfinityStore } from "@/store/useInfinityStore";
import { toast } from "sonner";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";

function revealCarouselSplit(
  manager: InfinityManager | null,
  groupId?: string | null,
) {
  useInfinityStore.getState().setCanvasRevealed(true);
  useInfinityStore.getState().requestChatOpen();
  const focus = () => {
    if (!manager) return;
    const wanted = groupId?.trim() || "";
    const frames = manager.getObjects().filter((object) => {
      if (!isInfinityFrame(object)) return false;
      if (!wanted) return true;
      const id = (object as { infinityGenerationId?: string }).infinityGenerationId;
      return id === wanted;
    });
    if (frames.length > 0) {
      manager.setActiveObjects(frames);
      manager.zoomToObjects(frames);
      return;
    }
    manager.zoomToFit();
  };
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => requestAnimationFrame(focus));
    return;
  }
  focus();
}

export type PanelRunHost = {
  canvasId: string | null;
  manager: InfinityManager | null;
  language: "ru" | "en" | "be";
  styleName: string | null;
  styleNameRef: MutableRefObject<string | null>;
  format: string;
  slidesCountRef: MutableRefObject<number>;
  sessionBrand: string | null;
  sessionBrandRef: MutableRefObject<string | null>;
  workTokenRef: MutableRefObject<number>;
  pendingBriefTextRef: MutableRefObject<string>;
  boardBeforeGenerateRef: MutableRefObject<InfinityDocument | null>;
  busy: boolean;
  isGenerating: boolean;
  t: (key: string, values?: Record<string, string | number>) => string;
  onStudioGenerateComplete?: () => void;
  setBusy: Dispatch<SetStateAction<boolean>>;
  setChatMessages: Dispatch<SetStateAction<LocalChatMessage[]>>;
  setAnswers: Dispatch<SetStateAction<string[]>>;
  setSessions: Dispatch<SetStateAction<ChatSessionDto[]>>;
  setActiveSessionId: Dispatch<SetStateAction<string | null>>;
  setBriefField: Dispatch<SetStateAction<string | null>>;
  setAwaitingConsent: Dispatch<SetStateAction<boolean>>;
  beginTrace: (steps: ThinkingStep[]) => void;
  setTraceSteps: Dispatch<SetStateAction<ThinkingStep[]>>;
  endTrace: (status: ThinkingStatus) => void;
  askConsent: () => void;
};

export function useGenerationPanelRunners(host: PanelRunHost) {
  const workTokenRef = host.workTokenRef;
  const slidesCountRef = host.slidesCountRef;
  const sessionBrandRef = host.sessionBrandRef;
  const styleNameRef = host.styleNameRef;
  const isStale = (token: number) => token !== workTokenRef.current;

  const ensureSession = async (
    activeSession: ChatSessionDto | undefined,
  ): Promise<string | null> => {
    if (!host.canvasId) return null;
    if (activeSession?.id) return activeSession.id;
    const created = await createChatSession({ canvasId: host.canvasId });
    if (created.success === false) {
      toast.error(created.error);
      return null;
    }
    host.setSessions((prev) => [created.session, ...prev]);
    host.setActiveSessionId(created.session.id);
    useInfinityStore.getState().createChat();
    return created.session.id;
  };

  const reloadBoard = async () => {
    if (!host.canvasId) return null;
    const { getCanvas } = await import("@/actions/canvas");
    const canvas = await getCanvas(host.canvasId);
    if (!canvas.success) return null;
    const { isInfinityDocument, emptyInfinityDocument } =
      await import("@/lib/infinity/types");
    const doc = isInfinityDocument(canvas.canvasJSON)
      ? canvas.canvasJSON
      : emptyInfinityDocument();
    useInfinityStore.getState().setDocument(doc, false);
    useInfinityStore.getState().markClean();
    if (host.manager) await host.manager.loadDocument(doc);
    return doc;
  };

  const restoreBoardBeforeGenerate = async () => {
    const previous = host.boardBeforeGenerateRef.current;
    if (!previous || !host.canvasId) {
      await reloadBoard();
      return;
    }
    useInfinityStore.getState().setDocument(previous, false);
    useInfinityStore.getState().markClean();
    if (host.manager) await host.manager.loadDocument(previous);
    try {
      const { saveCanvas } = await import("@/actions/canvas");
      const store = useInfinityStore.getState();
      await saveCanvas({
        id: host.canvasId,
        canvasJSON: previous,
        title: store.canvasTitle,
        isPublic: store.isPublic,
      });
    } catch {
      /* best-effort */
    }
  };

  const flushBoardBeforeGenerate = async () => {
    if (!host.canvasId || !host.manager) return;
    const store = useInfinityStore.getState();
    try {
      const { saveCanvas } = await import("@/actions/canvas");
      const { documentWithoutSkeletons } = await import(
        "@/lib/infinity/build-skeleton-document"
      );
      const canvasJSON = documentWithoutSkeletons(
        host.manager.snapshot() ?? store.document,
      );
      if (!canvasJSON?.objects?.length) return;
      const saved = await saveCanvas({
        id: host.canvasId,
        canvasJSON,
        title: store.canvasTitle,
        isPublic: store.isPublic,
      });
      if (saved.success) {
        useInfinityStore.setState({ document: canvasJSON, isDirty: false });
      }
    } catch {
      /* best-effort */
    }
  };

  const runGenerate = async (
    text: string,
    nextAnswers: string[],
    sessionId: string,
    token = workTokenRef.current,
    replaceLastGeneration = false,
    replaceFrameIds: string[] = [],
    replaceObjectIds: string[] = [],
    selection: string | null = null,
  ) => {
    if (!host.canvasId) return;
    host.setBusy(true);
    useInfinityStore.getState().setGenerating(true);
    const { stripLiveSkeletonFrames } = await import(
      "@/lib/infinity/discard-skeleton-placeholders"
    );
    stripLiveSkeletonFrames(host.manager);
    const replaceIds =
      replaceFrameIds.length > 0
        ? replaceFrameIds
        : replaceLastGeneration && host.manager
          ? [...lastGenerationFrameIds(host.manager.snapshot())]
          : [];
    useInfinityStore.getState().setCanvasBusy({
      mode: "carousel",
      frameIds: replaceIds,
      appendCount:
        replaceIds.length > 0
          ? 0
          : replaceFrameIds.length > 0
            ? replaceFrameIds.length
            : slidesCountRef.current,
    });
    revealCarouselSplit(host.manager);
    host.boardBeforeGenerateRef.current = host.manager
      ? host.manager.snapshot()
      : useInfinityStore.getState().document;
    const priorTarget = host.manager ? snapshotCanvasTarget(host.manager) : null;
    const cleanTopic = clipPipelineTopic(stripSelectedObjectHint(text) || text);
    host.beginTrace([
      { label: host.t("tracePrepare"), status: "done" },
      { label: host.t("traceGenerate"), status: "running" },
    ]);
    try {
      await flushBoardBeforeGenerate();
      if (isStale(token)) {
        await restoreBoardBeforeGenerate();
        return;
      }
      const brandState = useInfinityStore.getState();
      const brandHandle =
        sessionBrandRef.current?.trim() ||
        brandState.brandKitName ||
        null;
      const { peekPendingAssetIds } = await import(
        "@/lib/studio/pending-assets"
      );
      const assetIds = peekPendingAssetIds(host.canvasId);
      const { peekPendingAgentFiles } = await import(
        "@/lib/studio/pending-agent-files"
      );
      const files = peekPendingAgentFiles(host.canvasId);
      const result = await generateChatCarousel({
        canvasId: host.canvasId,
        sessionId,
        topic: cleanTopic,
        language: host.language,
        answers: normalizeBriefAnswers(nextAnswers),
        questions: [
          useInfinityStore.getState().publicWorkSourceId
            ? "Keep the user brief as the carousel topic. Use the public work only for style."
            : "",
        ].filter(Boolean),
        slidesCount:
          replaceFrameIds.length > 0
            ? replaceFrameIds.length
            : slidesCountRef.current,
        styleName:
          (host.manager && replaceFrameIds.length > 0
            ? styleForFrameIds(host.manager, replaceFrameIds)
            : null) ||
          styleNameRef.current?.trim() ||
          null,
        selection: selection?.trim() || null,
        brand: brandHandle,
        brandKitId: brandState.brandKitId,
        assetIds,
        publicWorkId: useInfinityStore.getState().publicWorkSourceId,
        format: parseAgentFormat(host.format),
        files,
        generateMedia:
          host.format === "image" ||
          host.format === "video" ||
          host.format === "reel",
        replaceLastGeneration:
          replaceFrameIds.length > 0 ? false : replaceLastGeneration,
        replaceFrameIds,
        replaceObjectIds,
        requestId: pipelineRequestId(
          sessionId,
          generateRequestStamp(
            cleanTopic,
            replaceLastGeneration || replaceFrameIds.length > 0,
            [
              ...normalizeBriefAnswers(nextAnswers),
              replaceFrameIds.join(","),
              replaceObjectIds.join(","),
            ],
          ),
        ),
      });
      if (isStale(token)) {
        await restoreBoardBeforeGenerate();
        return;
      }
      if (result.success === false) {
        host.endTrace("error");
        toast.error(result.error);
        await reloadBoard();
        return;
      }
      if (result.mediaKind === "video" && result.mediaJobId) {
        for (let i = 0; i < 60; i += 1) {
          if (isStale(token)) return;
          await new Promise((resolve) => setTimeout(resolve, 2500));
          const polled = await pollChatMediaVideo({
            jobId: result.mediaJobId,
            canvasId: host.canvasId,
            sessionId,
            prompt: cleanTopic,
          });
          if (isStale(token)) return;
          if (polled.success === false) break;
          if (polled.urls.length > 0 || isVideoDoneStatus(polled.status)) break;
        }
      }
      useInfinityStore.getState().prependGeneration(result.historyItem);
      useInfinityStore
        .getState()
        .setTitle(stripSelectedObjectHint(result.title) || result.title);
      host.setChatMessages((prev) => [
        ...prev,
        {
          id: result.historyItem.id,
          role: ChatMessageRole.Generation,
          content:
            result.caption?.trim() ||
            stripSelectedObjectHint(result.title) ||
            result.title,
          previewUrls: result.historyItem.previewUrls,
          sourceUrls: result.sourceUrls,
          createdAt: result.historyItem.createdAt,
          styleName:
            result.historyItem.style || styleNameRef.current || undefined,
          topic: result.historyItem.topic,
          frameCount: result.frameCount,
          groupId: result.historyItem.groupId ?? result.historyItem.id,
        },
      ]);
      host.setAnswers([]);
      host.setBriefField(null);
      host.setAwaitingConsent(false);
      host.pendingBriefTextRef.current = "";
      const loaded = await listChatSessions({ canvasId: host.canvasId });
      if (!isStale(token) && loaded.success) host.setSessions(loaded.sessions);
      await reloadBoard();
      if (host.manager && host.canvasId) {
        const { applyPendingAssetsAsBackgrounds } = await import(
          "@/lib/studio/apply-asset-backgrounds"
        );
        await applyPendingAssetsAsBackgrounds(host.manager, host.canvasId);
        restoreCanvasTarget(
          host.manager,
          priorTarget,
          result.historyItem.groupId ?? result.historyItem.id,
          replaceLastGeneration ||
            replaceFrameIds.length > 0 ||
            priorTarget != null,
        );
        revealCarouselSplit(
          host.manager,
          result.historyItem.groupId ?? result.historyItem.id,
        );
      } else {
        revealCarouselSplit(host.manager);
      }
      host.endTrace("done");
      emitGenerationCompleted();
      playSound("success", 0.55);
      if (useInfinityStore.getState().studioChatBootstrap) {
        useInfinityStore.getState().clearStudioChatBootstrap();
      }
      useInfinityStore.getState().setPublicWorkSourceId(null);
      const { clearPendingAgentFiles } = await import(
        "@/lib/studio/pending-agent-files"
      );
      clearPendingAgentFiles();
      host.onStudioGenerateComplete?.();
    } catch (error) {
      if (isStale(token)) {
        await restoreBoardBeforeGenerate();
        return;
      }
      host.endTrace("error");
      toast.error(error instanceof Error ? error.message : host.t("failed"));
      await reloadBoard();
    } finally {
      if (!isStale(token)) {
        host.setBusy(false);
        useInfinityStore.getState().setGenerating(false);
      }
    }
  };

  const runAnalyze = async (
    text: string,
    activeSession: ChatSessionDto | undefined,
    nextAnswers: string[] = [],
    opts?: {
      userContent?: string;
      clarifyingAnswer?: boolean;
      skipQuestions?: boolean;
    },
  ) => {
    if (!host.canvasId || host.busy || host.isGenerating) {
      return;
    }
    const topic = clipPipelineTopic(text);
    const sessionId = await ensureSession(activeSession);
    if (!sessionId) return;
    const token = ++workTokenRef.current;
    host.setAwaitingConsent(false);
    host.setBusy(true);
    useInfinityStore.getState().setGenerating(true);
    useInfinityStore.getState().setCanvasBusy({ mode: "analyze" });
    useInfinityStore.getState().setCanvasRevealed(false);
    host.beginTrace([
      { label: host.t("traceClarify"), status: "running" },
      { label: host.t("traceGenerate"), status: "pending" },
    ]);
    try {
      const { peekPendingAssetIds } = await import(
        "@/lib/studio/pending-assets"
      );
      const { peekPendingAgentFiles } = await import(
        "@/lib/studio/pending-agent-files"
      );
      const result = await analyzeChatTopic({
        canvasId: host.canvasId,
        sessionId,
        topic,
        language: host.language,
        answers: normalizeBriefAnswers(nextAnswers),
        styleName: styleNameRef.current?.trim() || null,
        userContent: opts?.userContent,
        clarifyingAnswer: opts?.clarifyingAnswer ?? false,
        skipQuestions: opts?.skipQuestions ?? false,
        format: parseAgentFormat(host.format),
        assetIds: peekPendingAssetIds(host.canvasId),
        files: peekPendingAgentFiles(host.canvasId),
        requestId: pipelineRequestId(
          sessionId,
          `${topic}:${normalizeBriefAnswers(nextAnswers).join("|")}:${opts?.clarifyingAnswer ? "a" : "q"}`,
        ),
      });
      if (isStale(token)) return;
      if (result.success === false) {
        host.endTrace("error");
        toast.error(result.error);
        return;
      }
      host.setBriefField(result.field);
      host.setChatMessages((prev) =>
        mergeAnalyzeMessages({
          prev,
          incoming: result.messages.map(dtoToLocal),
          clarifyingAnswer: opts?.clarifyingAnswer ?? false,
          takenAnswers: nextAnswers,
        }),
      );
      host.setTraceSteps([
        {
          label: host.t("traceClarify"),
          status: "done",
          detail: result.message.slice(0, 120),
        },
        {
          label: host.t("traceGenerate"),
          status: result.readyToGenerate ? "pending" : "pending",
        },
      ]);
      if (result.readyToGenerate) {
        if (styleNameRef.current?.trim()) {
          host.askConsent();
          return;
        }
        await runGenerate(topic, nextAnswers, sessionId, token);
        return;
      }
      host.endTrace("done");
    } catch (error) {
      if (isStale(token)) return;
      host.endTrace("error");
      toast.error(error instanceof Error ? error.message : host.t("failed"));
    } finally {
      if (!isStale(token)) {
        host.setBusy(false);
        useInfinityStore.getState().setGenerating(false);
      }
    }
  };

  const runMedia = async (
    text: string,
    kind: typeof MediaKind.Image | typeof MediaKind.Video,
    sessionId: string,
    token = workTokenRef.current,
  ) => {
    if (!host.canvasId) return;
    host.setBusy(true);
    useInfinityStore.getState().setGenerating(true);
    useInfinityStore.getState().setCanvasBusy({
      mode: kind === MediaKind.Video ? "video" : "image",
      appendCount: 1,
    });
    if (useInfinityStore.getState().canvasRevealed) {
      useInfinityStore.getState().requestChatOpen();
    }
    host.beginTrace([{ label: host.t("traceMedia"), status: "running" }]);
    try {
      const result = await generateChatMedia({
        canvasId: host.canvasId,
        sessionId,
        prompt: text,
        kind,
        n: 1,
      });
      if (isStale(token)) return;
      if (result.success === false) {
        host.endTrace("error");
        toast.error(result.error);
        return;
      }
      let previewUrls = result.previewUrls;
      if (result.kind === MediaKind.Video && result.jobId) {
        for (let i = 0; i < 60; i += 1) {
          if (isStale(token)) return;
          await new Promise((resolve) => setTimeout(resolve, 2500));
          const polled = await pollChatMediaVideo({
            jobId: result.jobId,
            canvasId: host.canvasId,
            sessionId,
            prompt: text,
          });
          if (isStale(token)) return;
          if (polled.success === false) {
            host.endTrace("error");
            toast.error(polled.error);
            return;
          }
          if (polled.error) {
            host.endTrace("error");
            toast.error(host.t("mediaVideoFailed"));
            return;
          }
          const done =
            polled.urls.length > 0 || isVideoDoneStatus(polled.status);
          if (done) {
            previewUrls = polled.urls;
            break;
          }
        }
      }
      if (previewUrls.length === 0 && result.kind === MediaKind.Video) {
        host.endTrace("error");
        toast.error(host.t("mediaVideoFailed"));
        return;
      }
      host.setChatMessages((prev) => [
        ...prev.filter((m) => !isLocalUserChatMessageId(m.id)),
        {
          id: chatUserMessageId(result.messageId),
          role: ChatMessageRole.User,
          content: text,
        },
        {
          id: result.messageId,
          role: ChatMessageRole.Generation,
          kind: ChatMessageKind.Media,
          mediaKind: result.kind,
          content:
            result.kind === MediaKind.Video
              ? host.t("mediaVideoDone")
              : host.t("mediaReady", { kind: result.kind }),
          previewUrls,
          createdAt: new Date().toISOString(),
          topic: text,
          frameCount: previewUrls.length,
        },
      ]);
      if (previewUrls.length > 0) {
        useInfinityStore.getState().prependGeneration({
          id: result.messageId,
          topic: text,
          style: "",
          language: host.language,
          brand: useInfinityStore.getState().brandKitName,
          createdAt: new Date().toISOString(),
          frameCount: previewUrls.length,
          previewUrls,
        });
      }
      if (host.manager && previewUrls[0]) {
        try {
          const { panX, panY } = useInfinityStore.getState().viewport;
          const left = -panX + 80;
          const top = -panY + 80;
          if (result.kind === MediaKind.Image) {
            await host.manager.addImageFromUrl(previewUrls[0], left, top);
          } else if (result.kind === MediaKind.Video) {
            await host.manager.addVideoFromUrl(previewUrls[0], left, top);
          }
        } catch {
          /* best-effort */
        }
      }
      host.endTrace("done");
      emitGenerationCompleted();
      playSound("success", 0.55);
      if (useInfinityStore.getState().studioChatBootstrap) {
        useInfinityStore.getState().clearStudioChatBootstrap();
      }
      useInfinityStore.getState().setPublicWorkSourceId(null);
      host.onStudioGenerateComplete?.();
    } catch (error) {
      if (isStale(token)) return;
      host.endTrace("error");
      toast.error(error instanceof Error ? error.message : host.t("failed"));
    } finally {
      if (!isStale(token)) {
        host.setBusy(false);
        useInfinityStore.getState().setGenerating(false);
      }
    }
  };

  return {
    ensureSession,
    runGenerate,
    runAnalyze,
    runMedia,
    restoreBoardBeforeGenerate,
  };
}