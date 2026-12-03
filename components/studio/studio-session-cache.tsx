"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import type { GenerationEntitlement } from "@/lib/studio/generations";
import {
  invalidateStudioCommunity,
  invalidateStudioFolders,
  invalidateStudioGenerationStatus,
  invalidateStudioOrgScope,
  invalidateStudioProjects,
  patchGenerationEntitlement,
} from "@/lib/studio/queries";

/** Drop studio queries on sign-out and when studio events say the lists changed. */
export function StudioSessionCache() {
  const queryClient = useQueryClient();
  const { status } = useSession();

  useEffect(() => {
    if (status === "unauthenticated") queryClient.clear();
  }, [status, queryClient]);

  useEffect(() => {
    const onOrg = () => {
      void invalidateStudioOrgScope(queryClient);
    };
    const onFolders = () => {
      void invalidateStudioFolders(queryClient);
      // Folder moves / trash also change project lists.
      void invalidateStudioProjects(queryClient);
    };
    const onProjects = () => {
      void invalidateStudioProjects(queryClient);
    };
    const onCommunity = () => {
      void invalidateStudioCommunity(queryClient);
    };
    const onGenerations = (event: Event) => {
      const entitlement = (
        event as CustomEvent<{ entitlement?: Partial<GenerationEntitlement> }>
      ).detail?.entitlement;
      if (entitlement && Object.keys(entitlement).length > 0) {
        patchGenerationEntitlement(queryClient, entitlement);
        return;
      }
      void invalidateStudioGenerationStatus(queryClient);
    };

    window.addEventListener("studio:org-changed", onOrg, true);
    window.addEventListener("studio:folders-changed", onFolders, true);
    window.addEventListener("core:projects-changed", onProjects, true);
    window.addEventListener("core:community-changed", onCommunity, true);
    window.addEventListener("studio:generations-changed", onGenerations, true);
    return () => {
      window.removeEventListener("studio:org-changed", onOrg, true);
      window.removeEventListener("studio:folders-changed", onFolders, true);
      window.removeEventListener("core:projects-changed", onProjects, true);
      window.removeEventListener("core:community-changed", onCommunity, true);
      window.removeEventListener(
        "studio:generations-changed",
        onGenerations,
        true,
      );
    };
  }, [queryClient]);

  return null;
}
