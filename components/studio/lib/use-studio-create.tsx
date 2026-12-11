"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { createProject, saveAsNewProject } from "@/actions/projects";
import {
  fetchGenerationStatus,
  invalidateStudioGenerationStatus,
} from "@/lib/studio/queries";
import { useQueryClient } from "@tanstack/react-query";
import {
  BlankProjectDialog,
  type BlankProjectInput,
} from "@/components/studio/create/blank-project-dialog";
import {
  StudioFigmaImportDialog,
  type StudioFigmaImportResult,
} from "@/components/studio/create/studio-figma-import-dialog";
import { CommunityLibraryDialog } from "@/components/studio/dialogs/community-library-dialog";
import { JsonImportDialog } from "@/components/studio/json-import-dialog";
import {
  aiPaletteToProjectPalette,
  parseAiPalette,
} from "@/lib/ai/generate-palette";
import { normalizeDocument } from "@/lib/canvas/document";
import { inferPromptLanguage, normalizeHandle } from "@/lib/ai/prompt";
import { trackEvent } from "@/lib/analytics";
import { messages } from "@/lib/messages";
import { notify } from "@/lib/notify";
import { reportError } from "@/lib/report-error";
import { stashPendingCover } from "@/lib/studio/pending-cover";
import { stashPendingMedia } from "@/lib/studio/pending-attachments";
import { stashStudioIntent } from "@/lib/studio/pending-intent";
import { stashPendingSeamless } from "@/lib/studio/pending-seamless";
import { seedGeneratingDeck } from "@/lib/studio/generating-deck";
import { parseImportedTemplate } from "@/lib/templates/parse";
import { primeCompletionSound } from "@/lib/ui/completion-sound";
import type { StudioPromptSubmit } from "@/lib/studio/generation/types";
import { CANVAS_RATIOS, type RatioKey } from "@/lib/types";
import { useCanvasStore } from "@/store/useCanvasStore";


function draftTitle(topic: string): string {
  const trimmed = topic.trim().replace(/\s+/g, " ");
  if (trimmed.length <= 64) return trimmed;
  return `${trimmed.slice(0, 61).trimEnd()}…`;
}

type StudioCreateValue = {
  openBlank: () => void;
  openFigmaImport: () => void;
  openJsonImport: () => void;
  openCommunity: () => void;
  generating: boolean;
  setGenerating: (v: boolean) => void;
  generateError: string | null;
  setGenerateError: (v: string | null) => void;
  generateFromPrompt: (input: StudioPromptSubmit) => Promise<void>;
  generateCarousel: (input: {
    topic: string;
    modelId?: string;
    cover?: string;
    aspectRatio?: RatioKey;
    slidesCount?: number;
    language?: string;
    handle?: string;
    showHandle?: boolean;
    skillId?: string;
    seedText?: string;
    images?: string[];
    attachments?: StudioPromptSubmit["attachments"];
    useBrandKit?: boolean;
  }) => Promise<void>;
};

const StudioCreateContext = createContext<StudioCreateValue | null>(null);

export function StudioCreateProvider({
  children,
  onNeedAuth,
}: {
  children: ReactNode;
  onNeedAuth?: () => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, status } = useSession();
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [blankOpen, setBlankOpen] = useState(false);
  const [figmaOpen, setFigmaOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [blankBusy, setBlankBusy] = useState(false);
  const [jsonDraft, setJsonDraft] = useState<{
    name: string;
    text: string;
  } | null>(null);
  const [jsonBusy, setJsonBusy] = useState(false);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  const canGenerate = useCallback(async () => {
    try {
      const statusRow = await fetchGenerationStatus(queryClient);
      if (statusRow.entitlement.canGenerate) return true;
    } catch {
      return true;
    }
    window.dispatchEvent(
      new CustomEvent("studio:generations-changed", {
        detail: { entitlement: { canGenerate: false, remaining: 0 } },
      }),
    );
    return false;
  }, [queryClient]);

  const requireAuth = useCallback(() => {
    if (status === "authenticated") return true;
    onNeedAuth?.();
    return false;
  }, [status, onNeedAuth]);

  const openBlank = useCallback(() => {
    if (!requireAuth()) return;
    setBlankOpen(true);
  }, [requireAuth]);

  const openFigmaImport = useCallback(() => {
    if (!requireAuth()) return;
    setFigmaOpen(true);
  }, [requireAuth]);

  const openJsonImport = useCallback(() => {
    if (!requireAuth()) return;
    jsonInputRef.current?.click();
  }, [requireAuth]);

  const openCommunity = useCallback(() => {
    if (!requireAuth()) return;
    setLibraryOpen(true);
  }, [requireAuth]);

  const importStagedJson = useCallback(async () => {
    if (!jsonDraft) return;
    setGenerateError(null);
    setJsonBusy(true);
    try {
      const raw = JSON.parse(jsonDraft.text) as unknown;
      const parsed = parseImportedTemplate(raw);
      if (!parsed.ok || parsed.template.slides.length === 0) {
        throw new Error(
          parsed.ok === false ? parsed.error : messages.errors.notCanvasJson,
        );
      }
      const template = parsed.template;
      const aspectRatio: RatioKey = template.aspectRatio || "4:5";
      const dims = CANVAS_RATIOS[aspectRatio];
      let document = normalizeDocument(null);
      try {
        const row =
          raw && typeof raw === "object"
            ? (raw as Record<string, unknown>)
            : null;
        if (row?.palette) {
          document = {
            ...document,
            palette: aiPaletteToProjectPalette(parseAiPalette(row.palette)),
          };
        }
      } catch {
        // optional
      }
      const res = await saveAsNewProject({
        title:
          template.title ||
          jsonDraft.name.replace(/\.json$/i, "") ||
          "Imported",
        aspectRatio,
        width: dims.width,
        height: dims.height,
        slides: template.slides.map((canvasJSON) => ({
          canvasJSON,
          thumbnail: null,
        })),
        document,
      });
      if (!res.success || !("projectId" in res)) {
        throw new Error("error" in res ? res.error : messages.errors.importJson);
      }
      setJsonDraft(null);
      router.push(`/studio/editor?project=${res.projectId}`);
    } catch (err) {
      reportError(err, messages.errors.importJson);
      setGenerateError(
        err instanceof Error ? err.message : messages.errors.importJson,
      );
    } finally {
      setJsonBusy(false);
    }
  }, [jsonDraft, router]);

  const createBlankProject = useCallback(
    async (input: BlankProjectInput) => {
      setBlankBusy(true);
      setGenerateError(null);
      try {
        const created = await createProject({
          title: input.title,
          aspectRatio: input.aspectRatio,
          slidesCount: input.slidesCount,
          isPublic: input.isPublic,
        });
        if (created.success === false) {
          notify.error(created.error);
          throw new Error(created.error);
        }
        trackEvent("blank_project_created", {
          projectId: created.projectId,
          slidesCount: input.slidesCount,
          aspectRatio: input.aspectRatio,
        });
        router.push(`/studio/editor?project=${created.projectId}`);
      } catch (err) {
        reportError(err, messages.errors.createProject);
        throw err;
      } finally {
        setBlankBusy(false);
      }
    },
    [router],
  );

  const createFromFigma = useCallback(
    async (result: StudioFigmaImportResult) => {
      setGenerateError(null);
      const dims = CANVAS_RATIOS[result.aspectRatio];
      const saved = await saveAsNewProject({
        title: result.title,
        aspectRatio: result.aspectRatio,
        width: dims.width,
        height: dims.height,
        slides: result.slides.map((canvasJSON) => ({
          canvasJSON,
          thumbnail: null,
        })),
      });
      if (!saved.success || !("projectId" in saved)) {
        const message =
          "error" in saved ? saved.error : messages.errors.createProject;
        notify.error(message);
        throw new Error(message);
      }
      router.push(`/studio/editor?project=${saved.projectId}`);
    },
    [router],
  );

  const generateCarousel = useCallback(
    async (input: {
      topic: string;
      modelId?: string;
      cover?: string;
      aspectRatio?: RatioKey;
      slidesCount?: number;
      language?: string;
      handle?: string;
      showHandle?: boolean;
      skillId?: string;
      seedText?: string;
      images?: string[];
      attachments?: StudioPromptSubmit["attachments"];
      useBrandKit?: boolean;
      isPublic?: boolean;
    }) => {
      primeCompletionSound();
      setGenerateError(null);
      if (!(await canGenerate())) return;

      setGenerating(true);
      try {
        const topic = input.topic.trim();
        const aspectRatio: RatioKey = input.aspectRatio ?? "4:5";
        const slidesCount = Math.min(10, Math.max(1, input.slidesCount ?? 7));
        const language = input.language?.trim() || inferPromptLanguage(topic);
        const showHandle = input.showHandle !== false;
        const handle = showHandle
          ? normalizeHandle(
              input.handle ||
                session?.user?.name ||
                session?.user?.email?.split("@")[0],
            )
          : "";
        const images = (input.images ?? [])
          .map((u) => u.trim())
          .filter(Boolean);
        const cover = (input.cover?.trim() || images[0] || "").trim();
        const seedText = (input.seedText ?? "").trim().slice(0, 8000);
        const skillId = input.skillId?.trim() || undefined;

        const {
          assessGenerationPrompt,
          isTopicAbuseReason,
        } = await import("@/lib/studio/topic-guard");
        const guard = assessGenerationPrompt(topic, seedText || undefined);
        if (guard.ok === false) {
          // Abuse is enforced on the server (penalty). Soft-block empty/long here.
          if (isTopicAbuseReason(guard.reason)) {
            // Still hit the server action so the generation is deducted.
            const { generateCarousel: generateCarouselAction } = await import(
              "@/actions/ai"
            );
            const penalized = await generateCarouselAction({
              topic,
              seedText: seedText || undefined,
              aspectRatio,
              slidesCount,
              language,
              handle,
              showHandle,
              modelId: input.modelId,
              skillId,
            });
            const penalty =
              penalized.success === false
                ? penalized.error
                : messages.errors.topicAbusePenalty;
            await invalidateStudioGenerationStatus(queryClient);
            window.dispatchEvent(
              new CustomEvent("studio:generations-changed"),
            );
            notify.error(penalty);
            setGenerateError(penalty);
            return;
          }
          const soft =
            guard.reason === "empty"
              ? messages.errors.topicRequired
              : messages.errors.topicInvalid;
          notify.error(soft);
          setGenerateError(soft);
          return;
        }

        const title = draftTitle(topic);
        const created = await createProject({
          title,
          aspectRatio,
          slidesCount,
          isPublic: input.isPublic,
        });
        if (!created.success) {
          notify.error(messages.errors.createCarousel);
          setGenerateError(messages.errors.createCarousel);
          return;
        }

        stashPendingCover(created.projectId, cover);
        stashPendingMedia(created.projectId, {
          cover,
          images: images.length > 0 ? images : cover ? [cover] : [],
          seedText,
        });
        stashStudioIntent({
          type: "generate",
          projectId: created.projectId,
          topic,
          handle,
          showHandle,
          language,
          aspectRatio,
          slidesCount,
          cover: cover.startsWith("data:") ? "" : cover,
          modelId: input.modelId,
          skillId,
          seedText: seedText || undefined,
          useBrandKit: input.useBrandKit === true,
        });

        seedGeneratingDeck({
          projectId: created.projectId,
          title,
          aspectRatio,
          slidesCount,
        });

        trackEvent("carousel_created", {
          projectId: created.projectId,
          slidesCount,
          aspectRatio,
          language,
          modelId: input.modelId ?? null,
          skillId: skillId ?? null,
          images: images.length,
          hasSeedText: Boolean(seedText),
        });
        router.push(`/studio/editor?project=${created.projectId}`);
      } catch (err) {
        reportError(err, messages.errors.startGeneration);
        setGenerateError(
          err instanceof Error ? err.message : messages.errors.startGeneration,
        );
      } finally {
        setGenerating(false);
      }
    },
    [router, session?.user?.email, session?.user?.name, canGenerate, queryClient],
  );

  const createSeamlessCarousel = useCallback(
    async (input: {
      slices: string[];
      aspectRatio: RatioKey;
      width?: number;
      height?: number;
      isPublic?: boolean;
      title?: string;
    }) => {
      const slices = input.slices.filter(Boolean);
      if (slices.length < 2) {
        notify.error("Need at least 2 slides for a seamless split");
        return;
      }
      setGenerating(true);
      setGenerateError(null);
      try {
        const aspectRatio = input.aspectRatio;
        const slidesCount = Math.min(10, slices.length);
        const title = input.title?.trim() || "Seamless carousel";
        const created = await createProject({
          title,
          aspectRatio,
          slidesCount,
          width: input.width,
          height: input.height,
          isPublic: input.isPublic,
        });
        if (!created.success) {
          notify.error(messages.errors.createCarousel);
          setGenerateError(messages.errors.createCarousel);
          return;
        }
        stashPendingSeamless({
          projectId: created.projectId,
          aspectRatio,
          slices: slices.slice(0, slidesCount),
          width: input.width,
          height: input.height,
        });
        stashStudioIntent({ type: "new" });
        seedGeneratingDeck({
          projectId: created.projectId,
          title,
          aspectRatio,
          slidesCount,
        });
        trackEvent("carousel_created", {
          projectId: created.projectId,
          slidesCount,
          aspectRatio,
          mode: "seamless",
        });
        router.push(`/studio/editor?project=${created.projectId}`);
      } catch (err) {
        reportError(err, messages.errors.createCarousel);
        setGenerateError(
          err instanceof Error ? err.message : messages.errors.createCarousel,
        );
      } finally {
        setGenerating(false);
      }
    },
    [router],
  );

  const generateFromPrompt = useCallback(
    async (input: StudioPromptSubmit) => {
      if (input.mode === "seamless" && input.seamlessSlices?.length) {
        await createSeamlessCarousel({
          slices: input.seamlessSlices,
          aspectRatio: (input.aspectRatio as RatioKey | undefined) ?? "4:5",
          width: input.seamlessWidth,
          height: input.seamlessHeight,
          isPublic: input.isPublic,
          title: input.topic,
        });
        return;
      }
      await generateCarousel({
        topic: input.topic,
        modelId: input.modelId,
        cover: input.cover,
        aspectRatio: (input.aspectRatio as RatioKey | undefined) ?? undefined,
        slidesCount: input.slidesCount,
        language: input.language,
        handle: input.handle,
        showHandle: input.showHandle,
        skillId: input.skillId,
        seedText: input.seedText,
        images: input.images,
        attachments: input.attachments,
        useBrandKit: input.useBrandKit,
        isPublic: input.isPublic,
      });
    },
    [createSeamlessCarousel, generateCarousel],
  );

  const value = useMemo<StudioCreateValue>(
    () => ({
      openBlank,
      openFigmaImport,
      openJsonImport,
      openCommunity,
      generating,
      setGenerating,
      generateError,
      setGenerateError,
      generateFromPrompt,
      generateCarousel,
    }),
    [
      openBlank,
      openFigmaImport,
      openJsonImport,
      openCommunity,
      generating,
      generateError,
      generateFromPrompt,
      generateCarousel,
    ],
  );

  return (
    <StudioCreateContext.Provider value={value}>
      {children}
      <input
        ref={jsonInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0] ?? null;
          event.target.value = "";
          if (!file) return;
          void file.text().then((text) => {
            setGenerateError(null);
            setJsonDraft({ name: file.name, text });
          });
        }}
      />
      <BlankProjectDialog
        open={blankOpen}
        onOpenChange={setBlankOpen}
        busy={blankBusy}
        onSubmit={createBlankProject}
      />
      <StudioFigmaImportDialog
        open={figmaOpen}
        onOpenChange={setFigmaOpen}
        onNeedAuth={onNeedAuth}
        onImport={createFromFigma}
      />
      <JsonImportDialog
        open={jsonDraft !== null}
        fileName={jsonDraft?.name ?? ""}
        text={jsonDraft?.text ?? ""}
        busy={jsonBusy}
        onOpenChange={(open) => {
          if (!open && !jsonBusy) setJsonDraft(null);
        }}
        onImport={() => void importStagedJson()}
      />
      <CommunityLibraryDialog
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
      />
    </StudioCreateContext.Provider>
  );
}

export function useStudioCreate(): StudioCreateValue {
  const ctx = useContext(StudioCreateContext);
  if (!ctx) {
    throw new Error("useStudioCreate must be used within StudioCreateProvider");
  }
  return ctx;
}
