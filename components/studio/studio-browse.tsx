"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { SearchIcon as Search } from "@/components/icons/search";
import { TrashIcon as Trash2 } from "@/components/icons/trash";

import {
  emptyTrash,
  permanentlyDeleteProjects,
  restoreProjects,
  trashProjects,
} from "@/actions/projects";
import {
  useInvalidateStudioProjects,
  useUserFolders,
  useUserProjects,
} from "@/lib/studio/queries";
import { StudioBoardGrid } from "@/components/studio/browse/studio-board-grid";
import { StudioMarqueeSelect } from "@/components/studio/browse/studio-marquee-select";
import { StudioProjectCard } from "@/components/studio/browse/studio-project-card";
import { StudioProjectList } from "@/components/studio/browse/studio-project-list";
import { StudioProjectSelectionBar } from "@/components/studio/browse/studio-project-selection-bar";
import {
  StudioContent,
  StudioContentBody,
  studioPageBodyClass,
  studioPageSubClass,
  studioPageTitleClass,
} from "@/components/studio/ui/studio-content";
import { matchesProjectSmartSearch } from "@/lib/studio/smart-search";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StudioViewToggle } from "@/components/studio/ui/studio-view-toggle";
import { useTranslations } from "next-intl";

type MainTab = "all" | "starred" | "trash";

function tabFromParam(tabParam: string | null): MainTab {
  if (tabParam === "starred" || tabParam === "trash") return tabParam;
  return "all";
}

export function StudioBrowse() {
  const t = useTranslations("studio.browse");
  const ts = useTranslations("studio");
  const tc = useTranslations("common");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();
  const signedIn = status !== "unauthenticated";

  // Legacy community links → dedicated route
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab !== "community" && tab !== "templates") return;
    const notice = searchParams.get("notice");
    const href = notice
      ? `/studio/community?notice=${encodeURIComponent(notice)}`
      : "/studio/community";
    router.replace(href);
  }, [router, searchParams]);

  const [activeTab, setActiveTab] = useState<MainTab>(() =>
    tabFromParam(searchParams.get("tab")),
  );
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"list" | "grid">("list");
  const [sort, setSort] = useState("last-opened");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const folderId = searchParams.get("folder");
  const inTrash = activeTab === "trash";
  const projectsQuery = useUserProjects(folderId ?? "", signedIn, {
    trashed: inTrash,
  });
  const foldersQuery = useUserFolders(signedIn);
  const projects = useMemo(
    () => projectsQuery.data?.projects ?? [],
    [projectsQuery.data],
  );
  const folders = useMemo(
    () => foldersQuery.data?.folders ?? [],
    [foldersQuery.data],
  );
  const loadingProjects =
    signedIn && !projectsQuery.data && !projectsQuery.isError;
  const refreshProjects = useInvalidateStudioProjects();

  const activeFolder = useMemo(
    () => folders.find((f) => f.id === folderId) ?? null,
    [folders, folderId],
  );

  const visibleProjects = useMemo(() => {
    const filtered = projects.filter((p) => {
      if (activeTab === "starred" && !p.isSaved) return false;
      if (!matchesProjectSmartSearch(search, p, tc("untitled"))) return false;
      return true;
    });

    const sorted = [...filtered];
    if (sort === "alphabetical") {
      sorted.sort((a, b) =>
        (a.title || "").localeCompare(b.title || "", undefined, {
          sensitivity: "base",
        }),
      );
    } else if (sort === "last-created") {
      sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    } else {
      sorted.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
    }
    return sorted;
  }, [projects, activeTab, search, sort, tc]);

  const urlTab = searchParams.get("tab");
  useEffect(() => {
    setActiveTab(tabFromParam(urlTab));
  }, [urlTab]);

  useEffect(() => {
    setSelectedIds(new Set());
  }, [activeTab, folderId]);

  useEffect(() => {
    const onSidebarSearch = (event: Event) => {
      const query = (event as CustomEvent<{ query?: string }>).detail?.query;
      if (typeof query === "string") setSearch(query);
    };
    window.addEventListener("studio:sidebar-search", onSidebarSearch);
    return () =>
      window.removeEventListener("studio:sidebar-search", onSidebarSearch);
  }, []);

  const pageTitle = activeFolder
    ? activeFolder.name
    : activeTab === "starred"
      ? t("starred")
      : activeTab === "trash"
        ? t("trash")
        : t("projects");

  const pageDescription = activeFolder
    ? t("folderSub")
    : activeTab === "starred"
      ? t("starredSub")
      : activeTab === "trash"
        ? t("trashSub")
        : t("projectsSub");

  const openProject = (id: string) => {
    if (inTrash) return;
    router.push(`/studio/editor?project=${id}`);
  };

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

  const selectedList = useMemo(
    () => visibleProjects.filter((p) => selectedIds.has(p.id)).map((p) => p.id),
    [visibleProjects, selectedIds],
  );

  const afterBulk = () => {
    setSelectedIds(new Set());
    refreshProjects();
    window.dispatchEvent(new CustomEvent("core:projects-changed"));
    window.dispatchEvent(new CustomEvent("core:community-changed"));
    window.dispatchEvent(new CustomEvent("studio:folders-changed"));
  };

  const handleTrashSelected = async () => {
    await trashProjects(selectedList);
    afterBulk();
  };

  const handleRestoreSelected = async () => {
    await restoreProjects(selectedList);
    afterBulk();
  };

  const handleDeleteForeverSelected = async () => {
    await permanentlyDeleteProjects(selectedList);
    afterBulk();
  };

  const handleEmptyTrash = async () => {
    await emptyTrash();
    afterBulk();
  };

  return (
    <StudioContent>
      <StudioContentBody className={studioPageBodyClass}>
        <div
          data-no-marquee
          className="mb-6 flex flex-wrap items-end justify-between gap-3"
        >
          <div>
            <h1 className={studioPageTitleClass}>{pageTitle}</h1>
            <p className={studioPageSubClass}>{pageDescription}</p>
          </div>
          {inTrash && visibleProjects.length > 0 ? (
            <Button
              type="button"
              variant="ghost"
              className="rounded-md bg-muted/40 px-3 text-[13px] shadow-none hover:bg-muted/60"
              onClick={() => void handleEmptyTrash()}
            >
              <Trash2 className="size-5" />
              {t("emptyTrash")}
            </Button>
          ) : null}
        </div>

        <div
          data-no-marquee
          className="mb-5 flex min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3"
        >
          <div className="relative w-full sm:max-w-lg sm:min-w-[18rem] sm:flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchProjects")}
              className="w-full rounded-md border-none bg-muted/40 pr-4 pl-10 text-[13px] shadow-none placeholder:text-muted-foreground/70 focus:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/20"
            />
          </div>

          <div className="ml-auto flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="rounded-md border-none bg-muted/40 px-3 text-[13px] shadow-none hover:bg-muted/60 data-[state=open]:bg-muted/60"
                >
                  {t("sort")}{" "}
                  <ChevronDown className="ml-1 size-3.5 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-48 rounded-2xl p-1.5"
              >
                {[
                  { id: "last-opened", label: t("sortLastOpened") },
                  { id: "last-modified", label: t("sortLastModified") },
                  { id: "alphabetical", label: t("sortAlphabetical") },
                  { id: "last-created", label: t("sortLastCreated") },
                ].map((option) => (
                  <DropdownMenuItem
                    key={option.id}
                    onClick={() => setSort(option.id)}
                    className="flex cursor-pointer items-center gap-2 rounded-xl text-[13px] focus:bg-muted/50"
                  >
                    <div className="flex w-4 items-center justify-center">
                      {sort === option.id ? <Check className="size-5" /> : null}
                    </div>
                    {option.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <StudioViewToggle view={view} onChange={setView} />
          </div>
        </div>

        {loadingProjects && projects.length === 0 ? (
          <div className="flex justify-center py-20">
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <StudioMarqueeSelect
            className="min-h-[min(60vh,36rem)]"
            onMarquee={applyMarquee}
            onClear={() => setSelectedIds(new Set())}
          >
            {view === "list" ? (
              visibleProjects.length > 0 ? (
                <StudioProjectList
                  projects={visibleProjects}
                  selectedIds={selectedIds}
                  inTrash={inTrash}
                  onSelectAll={() =>
                    setSelectedIds(
                      new Set(visibleProjects.map((project) => project.id)),
                    )
                  }
                  onOpen={openProject}
                  onToggleSelect={toggleSelect}
                  onChanged={refreshProjects}
                />
              ) : null
            ) : (
              <StudioBoardGrid columns={7}>
                {visibleProjects.map((project) => (
                  <StudioProjectCard
                    key={project.id}
                    project={project}
                    selected={selectedIds.has(project.id)}
                    inTrash={inTrash}
                    onOpen={() => openProject(project.id)}
                    onToggleSelect={(opts) => toggleSelect(project.id, opts)}
                    onChanged={refreshProjects}
                    onSelectAll={() =>
                      setSelectedIds(
                        new Set(visibleProjects.map((item) => item.id)),
                      )
                    }
                  />
                ))}
              </StudioBoardGrid>
            )}

            {signedIn &&
            !loadingProjects &&
            visibleProjects.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-[22px] text-foreground">
                  {search.trim()
                    ? ts("nothingFound")
                    : folderId
                      ? t("folderEmpty")
                      : activeTab === "starred"
                        ? t("noStarred")
                        : activeTab === "trash"
                          ? t("noTrash")
                          : t("noProjects")}
                </p>
                <p className="mt-2 text-[13px] text-muted-foreground">
                  {search.trim()
                    ? t("tryAnotherSearch")
                    : activeTab === "trash"
                      ? t("trashHint")
                      : t("generateHint")}
                </p>
              </div>
            ) : null}

            <StudioProjectSelectionBar
              count={selectedList.length}
              inTrash={inTrash}
              className="mt-8"
              onClear={() => setSelectedIds(new Set())}
              onSelectAll={() =>
                setSelectedIds(
                  new Set(visibleProjects.map((project) => project.id)),
                )
              }
              onTrash={() => void handleTrashSelected()}
              onRestore={() => void handleRestoreSelected()}
              onDeleteForever={() => void handleDeleteForeverSelected()}
            />
          </StudioMarqueeSelect>
        )}
      </StudioContentBody>
    </StudioContent>
  );
}
