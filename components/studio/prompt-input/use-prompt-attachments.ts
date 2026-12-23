"use client";

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { toast } from "sonner";

import {
  createMediaAsset,
  type MediaAssetListItem,
} from "@/actions/assets";
import {
  fileToDataUrl,
  filterImageFiles,
  MAX_ASSETS,
  MAX_BYTES,
} from "@/lib/studio/pending-assets";
import {
  AGENT_FILE_MAX,
  isAgentDocumentFile,
} from "@/lib/ai/files";
import { messages } from "@/lib/messages";

import { revokeAttachedPreviews, uploadsAreBusy } from "./helpers";
import type { AttachedAsset } from "./types";

export function usePromptAttachments({
  status,
  setAuthOpen,
  tPrompt,
}: {
  status: string;
  setAuthOpen: Dispatch<SetStateAction<boolean>>;
  tPrompt: (key: string, values?: Record<string, string | number>) => string;
}) {
  const [attached, setAttached] = useState<AttachedAsset[]>([]);
  const assetsInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      revokeAttachedPreviews(attached);
    };
    // Revoke only on unmount for the current snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const patchAttached = (
    localId: string,
    patch: Partial<AttachedAsset>,
  ) => {
    setAttached((prev) =>
      prev.map((row) => (row.localId === localId ? { ...row, ...patch } : row)),
    );
  };

  const uploadAttached = async (row: AttachedAsset) => {
    patchAttached(row.localId, {
      status: "uploading",
      progress: 0.15,
      error: undefined,
    });
    try {
      const dataUrl = await fileToDataUrl(row.file);
      patchAttached(row.localId, { status: "processing", progress: 1 });
      const result = await createMediaAsset({
        name: row.name,
        dataUrl,
        mimeType: row.type.startsWith("image/") ? row.type : undefined,
        bytes: row.size,
      });
      if (result.success === false) {
        patchAttached(row.localId, {
          status: "error",
          error: result.error,
          progress: 0,
        });
        return;
      }
      patchAttached(row.localId, {
        status: "ready",
        progress: 1,
        assetId: result.asset.id,
        error: undefined,
      });
    } catch (error) {
      patchAttached(row.localId, {
        status: "error",
        error:
          error instanceof Error ? error.message : messages.errors.generic,
        progress: 0,
      });
    }
  };

  const removeAttached = (localId: string) => {
    setAttached((prev) => {
      const row = prev.find((a) => a.localId === localId);
      if (row?.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(row.previewUrl);
      }
      return prev.filter((a) => a.localId !== localId);
    });
  };

  const openAttachFiles = () => {
    window.setTimeout(() => assetsInputRef.current?.click(), 0);
  };

  const attachLibraryAsset = (asset: MediaAssetListItem) => {
    if (status !== "authenticated") {
      setAuthOpen(true);
      return false;
    }
    const prev = attached;
    if (prev.some((row) => row.assetId === asset.id)) {
      toast.message(tPrompt("assetAlreadyAdded"));
      return false;
    }
    if (prev.length >= MAX_ASSETS) {
      toast.message(tPrompt("assetAlreadyAdded"));
      return false;
    }
    setAttached((rows) => [
      ...rows,
      {
        localId: `lib-${asset.id}`,
        name: asset.name,
        size: asset.bytes ?? 0,
        type: asset.mimeType,
        file: new File([], asset.name, { type: asset.mimeType }),
        previewUrl: asset.dataUrl,
        status: "ready",
        progress: 1,
        assetId: asset.id,
      },
    ]);
    return true;
  };

  /** Attach photos to the prompt — generate uses them as carousel backgrounds. */
  const attachPromptFiles = (files: FileList | File[]) => {
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    const incoming = Array.from(files);
    const images = incoming.filter((file) => file.type.startsWith("image/"));
    const documents = incoming.filter((file) => isAgentDocumentFile(file));
    if (images.some((file) => file.size > MAX_BYTES)) {
      toast.error(messages.errors.assetTooLarge);
    }
    const nextImages = filterImageFiles(images);
    const imageCount = attached.filter((row) => row.type.startsWith("image/")).length;
    const docCount = attached.filter((row) => !row.type.startsWith("image/")).length;
    const imageRoom = Math.max(0, MAX_ASSETS - imageCount);
    const docRoom = Math.max(0, AGENT_FILE_MAX - docCount);
    if (nextImages.length > 0 && imageRoom === 0) {
      toast.message(tPrompt("tooManyFiles", { max: MAX_ASSETS }));
    }
    if (documents.length > 0 && docRoom === 0) {
      toast.message(tPrompt("tooManyFiles", { max: AGENT_FILE_MAX }));
    }
    const imageRows: AttachedAsset[] = nextImages.slice(0, imageRoom).map((file) => ({
      localId: `file-${crypto.randomUUID()}`,
      name: file.name,
      size: file.size,
      type: file.type,
      file,
      previewUrl: URL.createObjectURL(file),
      status: "uploading",
      progress: 0,
    }));
    const docRows: AttachedAsset[] = documents.slice(0, docRoom).map((file) => ({
      localId: `doc-${crypto.randomUUID()}`,
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
      file,
      previewUrl: "",
      status: "ready",
      progress: 1,
    }));
    if (imageRows.length === 0 && docRows.length === 0) return;
    setAttached((prev) => [...prev, ...imageRows, ...docRows]);
    for (const row of imageRows) void uploadAttached(row);
  };

  const clearAttached = () => {
    revokeAttachedPreviews(attached);
    setAttached([]);
  };

  return {
    attached,
    assetsInputRef,
    uploadAttached,
    removeAttached,
    openAttachFiles,
    attachLibraryAsset,
    attachPromptFiles,
    clearAttached,
    uploadsBusy: uploadsAreBusy(attached),
  };
}
