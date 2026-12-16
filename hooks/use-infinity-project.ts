"use client";

import { useCallback, useRef } from "react";
import { useSession } from "next-auth/react";

import {
  createProject,
  getProjectById,
  saveProject,
  updateProjectTitle,
} from "@/actions/projects";
import { useInfinityManager } from "@/context/infinity-canvas";
import {
  emptyInfinityDocument,
  isInfinityDocument,
  type InfinityDocument,
} from "@/lib/infinity/types";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import { useInfinityStore } from "@/store/useInfinityStore";
import type { RatioKey } from "@/lib/types";

function setProjectInUrl(projectId: string) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.set("project", projectId);
  window.history.replaceState({}, "", url.toString());
}

function notifyProjectsChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("core:projects-changed"));
}

function documentFromProjectPayload(payload: {
  canvasJSON?: unknown;
  slides?: Array<{ canvasJSON: unknown }>;
}): InfinityDocument {
  if (isInfinityDocument(payload.canvasJSON)) {
    return payload.canvasJSON;
  }
  const first = payload.slides?.[0]?.canvasJSON;
  if (isInfinityDocument(first)) return first;
  return emptyInfinityDocument();
}

export function useInfinityProject() {
  const { status } = useSession();
  const manager = useInfinityManager();
  const savingRef = useRef(false);

  const loadProject = useCallback(
    async (projectId: string) => {
      const store = useInfinityStore.getState();
      store.setLoading(true);
      try {
        const result = await getProjectById(projectId);
        if (!result.success) {
          store.setLoading(false);
          return { success: false as const, error: messages.errors.projectNotFound, missing: true };
        }

        const doc = documentFromProjectPayload({
          canvasJSON: result.project.canvasJSON,
          slides: result.project.slides.map((slide) => ({
            canvasJSON: slide.canvasJSON,
          })),
        });

        store.setProjectMeta({
          projectId: result.project.id,
          title: result.project.title,
          isPublic: result.project.isPublic,
        });
        store.setDocument(doc, false);
        store.markClean();

        if (manager) {
          manager.setGenerationHistory(doc.generationHistory ?? []);
          await manager.loadDocument(doc);
          store.setHistoryFlags({
            canUndo: manager.canUndo(),
            canRedo: manager.canRedo(),
          });
        }

        store.setLoading(false);
        return { success: true as const };
      } catch (error) {
        store.setLoading(false);
        reportError(error, messages.errors.loadProject);
        return {
          success: false as const,
          error: messages.errors.loadProject,
          missing: false,
        };
      }
    },
    [manager],
  );

  const persist = useCallback(async () => {
    if (status !== "authenticated") {
      return { success: false as const, error: messages.errors.signIn };
    }
    if (savingRef.current) {
      return { success: false as const, error: "busy" };
    }

    const store = useInfinityStore.getState();
    const live = manager ? manager.snapshot() : store.document;
    const title = store.projectTitle.trim() || "Untitled";
    const aspectRatio = "4:5" as RatioKey;
    const width = 1080;
    const height = 1350;

    savingRef.current = true;
    try {
      let projectId = store.projectId;
      if (!projectId) {
        const created = await createProject({
          title,
          aspectRatio,
          width,
          height,
          slidesCount: 1,
        });
        if (!created.success) {
          return { success: false as const, error: messages.errors.createProject };
        }
        projectId = created.projectId;
        store.setProjectMeta({ projectId, title });
        setProjectInUrl(projectId);
      }

      const saved = await saveProject(projectId, {
        title,
        aspectRatio,
        width,
        height,
        slides: [{ canvasJSON: live as unknown as never, thumbnail: null }],
      });
      if (!saved.success) {
        return { success: false as const, error: messages.errors.saveProject };
      }
      store.setDocument(live, false);
      store.markClean();
      notifyProjectsChanged();
      return { success: true as const, projectId };
    } catch (error) {
      reportError(error, messages.errors.saveProject);
      return { success: false as const, error: messages.errors.saveProject };
    } finally {
      savingRef.current = false;
    }
  }, [manager, status]);

  const rename = useCallback(
    async (title: string) => {
      const trimmed = title.trim() || "Untitled";
      useInfinityStore.getState().setTitle(trimmed);
      const projectId = useInfinityStore.getState().projectId;
      if (!projectId || status !== "authenticated") return;
      try {
        await updateProjectTitle(projectId, trimmed);
        notifyProjectsChanged();
      } catch (error) {
        reportError(error, messages.errors.renameProject);
      }
    },
    [status],
  );

  return { loadProject, persist, rename };
}
