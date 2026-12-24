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
import {
  formatFrameSize,
  formatPlacesOnCanvas,
  formatUsesSlideFrames,
  formatTraceLabelKey,
  lockRequestedFormat,
  parseAgentFormat,
} from "@/lib/ai/formats";
import {
  createGenerationWait,
  GenerationTimeoutError,
} from "@/lib/ai/generation-timeout";
import { SLIDE_GAP } from "@/lib/infinity/from-slides";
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
import { objectSceneBox } from "@/lib/infinity/frame-parent";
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
import { getGenerationStore } from "@/store/generation";
import { useInfinityStore } from "@/store/useInfinityStore";
import { toast } from "sonner";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";

function skeletonSceneBox(
  manager: InfinityManager,
  format: ReturnType<typeof parseAgentFormat>,
  count: number,
) {
  const size = formatFrameSize(format === "auto" ? "carousel" : format);
  const n = Math.max(1, count);
  const frames = manager.getObjects().filter((object) => isInfinityFrame(object));
  let left = 0;
  let top = 0;
  if (frames.length > 0) {
    let right = 0;
    let seen = false;
    for (const frame of frames) {
      const box = objectSceneBox(frame);
      const edge = box.left + box.width;
      if (!seen || edge >= right) {
        right = edge;
        top = box.top;
        seen = true;
      }
    }
    left = right + SLIDE_GAP;
  }
  const append = {
    left,
    top,
    width: n * size.width + Math.max(0, n - 1) * SLIDE_GAP,
    height: size.height,
  };
  if (frames.length === 0) return append;
  let minX = append.left;
  let minY = append.top;
  let maxX = append.left + append.width;
  let maxY = append.top + append.height;
  for (const frame of frames) {
    const box = objectSceneBox(frame);
    minX = Math.min(minX, box.left);
    minY = Math.min(minY, box.top);
    maxX = Math.max(maxX, box.left + box.width);
    maxY = Math.max(maxY, box.top + box.height);
  }
  return {
    left: minX,
    top: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

function revealCarouselSplit(
  manager: InfinityManager | null,
  groupId?: string | null,
  sceneBox?: { left: number; top: number; width: number; height: number } | null,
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
    if (sceneBox) {
      manager.fitSceneRect(sceneBox);
      return;
    }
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
  publicWorkStyleRef: MutableRefObject<string | null>;
  formatRef: MutableRefObject<string>;
  slidesCountRef: MutableRefObject<number>;
  sessionBrandRef: MutableRefObject<string | null>;
  workTokenRef: MutableRefObject<number>;
  pendingBriefTextRef: MutableRefObject<string>;
  boardBeforeGenerateRef: MutableRefObject<InfinityDocument | null>;
  timeoutMessage: string;
  t: (key: string, values?: Record<string, string | number>) => string;
  onStudioGenerateComplete?: () => void;
  setBusy: Dispatch<SetStateAction<boolean>>;
  setChatMessages: Dispatch<SetStateAction<LocalChatMessage[]>>;
  setAnswers: Dispatch<SetStateAction<string[]>>;
  setSessions: Dispatch<SetStateAction<ChatSessionDto[]>>;
  setActiveSessionId: Dispatch<SetStateAction<string | null>>;
  setBriefField: Dispatch<SetStateAction<string | null>>;
  beginTrace: (steps: ThinkingStep[]) => void;
  setTraceSteps: Dispatch<SetStateAction<ThinkingStep[]>>;
  endTrace: (status: ThinkingStatus) => void;
};

export function useGenerationPanelRunners(host: PanelRunHost) {
  const workTokenRef = host.workTokenRef;
  const slidesCountRef = host.slidesCountRef;
  const sessionBrandRef = host.sessionBrandRef;
  const publicWorkStyleRef = host.publicWorkStyleRef;
  const formatRef = host.formatRef;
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
    formatOverride?: string | null,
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
    const generateFormat = parseAgentFormat(formatOverride ?? formatRef.current);
    const placesOnCanvas = formatPlacesOnCanvas(generateFormat);
    const usesFrames = formatUsesSlideFrames(generateFormat);
    const appendCount =
      !usesFrames || replaceIds.length > 0
        ? 0
        : replaceFrameIds.length > 0
          ? replaceFrameIds.length
          : slidesCountRef.current;
    useInfinityStore.getState().setCanvasBusy({
      mode:
        generateFormat === "image"
          ? "image"
          : generateFormat === "video"
            ? "video"
            : "carousel",
      format: generateFormat,
      frameIds: replaceIds,
      appendCount,
    });
    if (placesOnCanvas) {
      const sceneBox =
        host.manager && replaceIds.length === 0
          ? skeletonSceneBox(
              host.manager,
              generateFormat,
              Math.max(1, appendCount),
            )
          : null;
      revealCarouselSplit(host.manager, null, sceneBox);
    } else {
      useInfinityStore.getState().setCanvasRevealed(false);
    }
    host.boardBeforeGenerateRef.current = host.manager
      ? host.manager.snapshot()
      : useInfinityStore.getState().document;
    const priorTarget = host.manager ? snapshotCanvasTarget(host.manager) : null;
    const cleanTopic = clipPipelineTopic(stripSelectedObjectHint(text) || text);
    host.beginTrace([
      { label: host.t("tracePrepare"), status: "done" },
      { label: host.t(formatTraceLabelKey(generateFormat)), status: "running" },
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
      const wait = createGenerationWait(host.timeoutMessage);
      const generation = generateChatCarousel({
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
          publicWorkStyleRef.current,
        selection: selection?.trim() || null,
        brand: brandHandle,
        brandKitId: brandState.brandKitId,
        assetIds,
        publicWorkId: useInfinityStore.getState().publicWorkSourceId,
        format: generateFormat,
        files,
        generateMedia:
          generateFormat === "image" ||
          generateFormat === "video" ||
          generateFormat === "reel",
        replaceLastGeneration:
          replaceFrameIds.length > 0 ? false : replaceLastGeneration,
        replaceFrameIds,
        replaceObjectIds,
        requestId: pipelineRequestId(
          sessionId,
          generateFormat,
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
      const result = await wait(generation);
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
      let mediaUrls = result.mediaUrls;
      if (result.mediaKind === "video" && result.mediaJobId) {
        for (;;) {
          await wait(new Promise((resolve) => setTimeout(resolve, 2500)));
          if (isStale(token)) return;
          const polled = await wait(pollChatMediaVideo({
            jobId: result.mediaJobId,
            canvasId: host.canvasId,
            sessionId,
            prompt: cleanTopic,
          }));
          if (isStale(token)) return;
          if (polled.success === false) break;
          if (polled.urls.length > 0) {
            mediaUrls = polled.urls;
            break;
          }
          if (isVideoDoneStatus(polled.status)) break;
        }
      }
      useInfinityStore.getState().prependGeneration(result.historyItem);
      useInfinityStore
        .getState()
        .setTitle(stripSelectedObjectHint(result.title) || result.title);
      const previewUrls =
        result.mediaKind === "video" && mediaUrls.length > 0
          ? mediaUrls
          : result.historyItem.previewUrls.length > 0
            ? result.historyItem.previewUrls
            : mediaUrls;
      host.setChatMessages((prev) => [
        ...prev,
        {
          id: result.historyItem.id,
          role: ChatMessageRole.Generation,
          content:
            result.caption?.trim() ||
            stripSelectedObjectHint(result.title) ||
            result.title,
          previewUrls,
          sourceUrls:
            result.sourceUrls.length > 0 ? result.sourceUrls : previewUrls,
          createdAt: result.historyItem.createdAt,
          styleName: result.historyItem.style || publicWorkStyleRef.current || undefined,
          topic: result.historyItem.topic,
          frameCount: result.frameCount,
          groupId: result.historyItem.groupId ?? result.historyItem.id,
          format: result.format,
          mediaKind:
            result.mediaKind === "video" || result.mediaKind === "image"
              ? result.mediaKind
              : undefined,
        },
      ]);
      publicWorkStyleRef.current = null;
      host.setAnswers([]);
      host.setBriefField(null);
      host.pendingBriefTextRef.current = "";
      const loaded = await listChatSessions({ canvasId: host.canvasId });
      if (!isStale(token) && loaded.success) host.setSessions(loaded.sessions);
      const placedFormat = parseAgentFormat(result.format, generateFormat);
      if (!formatPlacesOnCanvas(placedFormat)) {
        useInfinityStore.getState().setCanvasRevealed(false);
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
        return;
      }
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
        const videoUrl = mediaUrls[0]?.trim();
        if (
          videoUrl &&
          (placedFormat === "video" || placedFormat === "reel")
        ) {
          try {
            const frames = host.manager
              .getObjects()
              .filter((object) => isInfinityFrame(object));
            const last = frames.at(-1);
            const left = last
              ? (last.left ?? 0) + (last.width ?? 0) + SLIDE_GAP
              : 0;
            await host.manager.addVideoFromUrl(videoUrl, left, last?.top ?? 0);
          } catch {
            /* best-effort */
          }
        }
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
      if (error instanceof GenerationTimeoutError) {
        stripLiveSkeletonFrames(host.manager);
        return;
      }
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
      format?: string | null;
    },
  ): Promise<boolean> => {
    const liveBusy = getGenerationStore().getState().busy;
    const liveGenerating = useInfinityStore.getState().isGenerating;
    if (!host.canvasId || liveBusy || liveGenerating) {
      return false;
    }
    const topic = clipPipelineTopic(text);
    if (topic.length < 2) return false;
    const analyzeFormat = parseAgentFormat(opts?.format ?? formatRef.current);
    const sessionId = await ensureSession(activeSession);
    if (!sessionId) return false;
    const token = ++workTokenRef.current;
    host.setBusy(true);
    useInfinityStore.getState().setGenerating(true);
    useInfinityStore.getState().setCanvasBusy({
      mode: "analyze",
      format: analyzeFormat,
    });
    useInfinityStore.getState().setCanvasRevealed(false);
    host.beginTrace([
      { label: host.t("traceClarify"), status: "running" },
      { label: host.t(formatTraceLabelKey(analyzeFormat)), status: "pending" },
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
        styleName: publicWorkStyleRef.current,
        userContent: opts?.userContent,
        clarifyingAnswer: opts?.clarifyingAnswer ?? false,
        skipQuestions: opts?.skipQuestions ?? false,
        format: analyzeFormat,
        assetIds: peekPendingAssetIds(host.canvasId),
        files: peekPendingAgentFiles(host.canvasId),
        requestId: pipelineRequestId(
          sessionId,
          analyzeFormat,
          `${topic}:${normalizeBriefAnswers(nextAnswers).join("|")}:${opts?.clarifyingAnswer ? "a" : "q"}`,
        ),
      });
      if (isStale(token)) return true;
      if (result.success === false) {
        host.endTrace("error");
        toast.error(result.error);
        return true;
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
      const decidedFormat = lockRequestedFormat(analyzeFormat, result.format);
      formatRef.current = decidedFormat;
      host.setTraceSteps([
        {
          label: host.t("traceClarify"),
          status: "done",
          detail: result.message.slice(0, 120),
        },
        {
          label: host.t(formatTraceLabelKey(decidedFormat)),
          status: "pending",
        },
      ]);
      if (result.readyToGenerate) {
        await runGenerate(
          topic,
          nextAnswers,
          sessionId,
          token,
          false,
          [],
          [],
          null,
          decidedFormat,
        );
        return true;
      }
      host.endTrace("done");
      return true;
    } catch (error) {
      if (isStale(token)) return true;
      host.endTrace("error");
      toast.error(error instanceof Error ? error.message : host.t("failed"));
      return true;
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
      format: kind === MediaKind.Video ? "video" : "image",
      appendCount: 1,
    });
    if (useInfinityStore.getState().canvasRevealed) {
      useInfinityStore.getState().requestChatOpen();
    }
    host.beginTrace([{ label: host.t("traceMedia"), status: "running" }]);
    try {
      const wait = createGenerationWait(host.timeoutMessage);
      const result = await wait(generateChatMedia({
        canvasId: host.canvasId,
        sessionId,
        prompt: text,
        kind,
        n: 1,
      }));
      if (isStale(token)) return;
      if (result.success === false) {
        host.endTrace("error");
        toast.error(result.error);
        return;
      }
      let previewUrls = result.previewUrls;
      if (result.kind === MediaKind.Video && result.jobId) {
        for (;;) {
          await wait(new Promise((resolve) => setTimeout(resolve, 2500)));
          if (isStale(token)) return;
          const polled = await wait(pollChatMediaVideo({
            jobId: result.jobId,
            canvasId: host.canvasId,
            sessionId,
            prompt: text,
          }));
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