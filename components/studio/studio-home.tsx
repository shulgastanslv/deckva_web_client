"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";

import {
  useInvalidateStudioProjects,
  useUserProjects,
} from "@/lib/studio/queries";
import { useStudioCreate } from "@/components/studio/lib/use-studio-create";
import { StudioBoardGrid } from "@/components/studio/browse/studio-board-grid";
import { studioBoardClass } from "@/components/studio/browse/studio-board-layout";
import { StudioMarqueeSelect } from "@/components/studio/browse/studio-marquee-select";
import { StudioProjectCard } from "@/components/studio/browse/studio-project-card";
import { StudioProjectList } from "@/components/studio/browse/studio-project-list";
import { StudioProjectSelectionBar } from "@/components/studio/browse/studio-project-selection-bar";
import { StudioHomeSkeleton } from "@/components/studio/start/studio-home-skeleton";
import { StudioStartSection } from "@/components/studio/start/studio-start-section";
import {
  StudioContent,
  StudioContentBody,
  studioPageBodyClass,
} from "@/components/studio/ui/studio-content";
import { StudioSectionHeader } from "@/components/studio/ui/studio-section-header";
import { StudioViewToggle } from "@/components/studio/ui/studio-view-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { trashProjects } from "@/actions/projects";
import { matchesProjectSmartSearch } from "@/lib/studio/smart-search";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

type ViewMode = "list" | "grid";

export function StudioHome() {
  const t = useTranslations("studio");
  const tc = useTranslations("common");
  const router = useRouter();
  const searchParams = useSearchParams();
  const topic = searchParams.get("topic")?.trim() ?? "";
  const { status } = useSession();
  const authPending = status === "loading";
  const signedIn = status !== "unauthenticated";
  const create = useStudioCreate();

  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => setHasMounted(true), []);

  const projectsQuery = useUserProjects("", signedIn);
  const projects = useMemo(
    () => projectsQuery.data?.projects ?? [],
    [projectsQuery.data],
  );
  const loadingProjects =
    signedIn && !projectsQuery.data && !projectsQuery.isError;
  const refreshProjects = useInvalidateStudioProjects();
  const [view, setView] = useState<ViewMode>("grid");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!topic) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("topic");
    url.searchParams.delete("generate");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [topic]);

  useEffect(() => {
    const onSidebarSearch = (event: Event) => {
      const query = (event as CustomEvent<{ query?: string }>).detail?.query;
      if (typeof query === "string") setSearch(query);
    };
    window.addEventListener("studio:sidebar-search", onSidebarSearch);
    return () =>
      window.removeEventListener("studio:sidebar-search", onSidebarSearch);
  }, []);

  const visibleProjects = useMemo(
    () =>
      projects
        .filter((p) =>
          matchesProjectSmartSearch(search, p, tc("untitled")),
        )
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        ),
    [projects, search, tc],
  );

  const recentProjects = useMemo(
    () => visibleProjects.slice(0, 12),
    [visibleProjects],
  );

  const selectedList = useMemo(
    () => recentProjects.filter((p) => selectedIds.has(p.id)).map((p) => p.id),
    [recentProjects, selectedIds],
  );

  const toggleSelect = (id: string, opts?: { additive?: boolean }) => {
    setSelectedIds((prev) => {
      const next = new Set(opts?.additive ? prev : []);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const applyMarquee = (ids: string[], opts: { additive: boolean }) => {
    setSelectedIds((prev) => {
      if (opts.additive) {
        const next = new Set(prev);
        for (const id of ids) next.add(id);
        return next;
      }
      return new Set(ids);
    });
  };

  const afterBulk = () => {
    setSelectedIds(new Set());
    refreshProjects();
    window.dispatchEvent(new CustomEvent("core:projects-changed"));
    window.dispatchEvent(new CustomEvent("core:community-changed"));
    window.dispatchEvent(new CustomEvent("studio:folders-changed"));
  };

  useEffect(() => {
    setSelectedIds(new Set());
  }, [search]);

  const empty =
    !search.trim() && !loadingProjects && projects.length === 0
      ? true
      : visibleProjects.length === 0;

  const bootLoading = !hasMounted || authPending;
  const recentLoading = signedIn && loadingProjects;

  return (
    <StudioContent>
      <StudioContentBody className={cn(studioPageBodyClass, "pt-8 sm:pt-24")}>
        {bootLoading ? (
          <StudioHomeSkeleton />
        ) : (
          <>
        <div data-no-marquee>
          <StudioStartSection
            topic={topic}
            onBrandKit={() => router.push("/studio/assets?tab=brand-kit")}
            onConnectors={() => router.push("/studio/connectors")}
            onGenerate={create.generateFromPrompt}
            generating={create.generating}
            generateError={create.generateError}
          />
        </div>

        <section className="mt-8">
          <div data-no-marquee>
            <StudioSectionHeader
              title={t("recent")}
              hint={t("recentHint")}
              trailing={
                signedIn && !empty && !recentLoading ? (
                  <StudioViewToggle view={view} onChange={setView} />
                ) : null
              }
            />
          </div>

          {recentLoading ? (
            <div className={studioBoardClass()}>
              {Array.from({ length: 7 }, (_, i) => (
                <div key={i} className="flex flex-col gap-2.5">
                  <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
                  <Skeleton className="h-4 w-3/4 rounded-md" />
                </div>
              ))}
            </div>
          ) : empty ? (
            <p className="text-[13px] text-muted-foreground">
              {search.trim() ? t("nothingFound") : t("noCarousels")}
            </p>
          ) : (
            <StudioMarqueeSelect
              className="min-h-[min(50vh,28rem)]"
              onMarquee={applyMarquee}
              onClear={() => setSelectedIds(new Set())}
            >
              {view === "list" ? (
                <StudioProjectList
                  projects={recentProjects}
                  selectedIds={selectedIds}
                  onOpen={(id) => router.push(`/studio/editor?project=${id}`)}
                  onToggleSelect={toggleSelect}
                  onChanged={refreshProjects}
                  onSelectAll={() =>
                    setSelectedIds(
                      new Set(recentProjects.map((project) => project.id)),
                    )
                  }
                />
              ) : (
                <StudioBoardGrid>
                  {recentProjects.map((project) => (
                    <StudioProjectCard
                      key={project.id}
                      project={project}
                      selected={selectedIds.has(project.id)}
                      onOpen={() =>
                        router.push(`/studio/editor?project=${project.id}`)
                      }
                      onToggleSelect={(opts) => toggleSelect(project.id, opts)}
                      onChanged={refreshProjects}
                      onSelectAll={() =>
                        setSelectedIds(
                          new Set(recentProjects.map((item) => item.id)),
                        )
                      }
                    />
                  ))}
                </StudioBoardGrid>
              )}

              <StudioProjectSelectionBar
                count={selectedList.length}
                inTrash={false}
                className="mt-6"
                onClear={() => setSelectedIds(new Set())}
                onSelectAll={() =>
                  setSelectedIds(
                    new Set(recentProjects.map((project) => project.id)),
                  )
                }
                onTrash={() => {
                  void trashProjects(selectedList).then(afterBulk);
                }}
                onRestore={() => undefined}
                onDeleteForever={() => undefined}
              />
            </StudioMarqueeSelect>
          )}
        </section>
          </>
        )}
      </StudioContentBody>
    </StudioContent>
  );
}
