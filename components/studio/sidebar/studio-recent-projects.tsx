"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { useUserProjects } from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

const RECENT_LIMIT = 6;

export function StudioRecentProjects() {
  const t = useTranslations("studio");
  const tc = useTranslations("common");
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const projectsQuery = useUserProjects("", signedIn);
  const projects = (projectsQuery.data?.projects ?? [])
    .slice()
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
    .slice(0, RECENT_LIMIT);

  return (
    <div className="mt-6 px-2.5">
      <div className="mb-1.5 flex items-center justify-between px-1.5">
        <p className="text-[12px] font-medium text-muted-foreground">
          {t("recentProjects")}
        </p>
      </div>

      {!signedIn ? (
        <p className="px-1.5 text-[12px] leading-relaxed text-muted-foreground">
          {t("recentProjectsSignIn")}
        </p>
      ) : projects.length === 0 ? (
        <p className="px-1.5 py-1 text-[12px] leading-relaxed text-muted-foreground">
          {projectsQuery.isLoading ? tc("loading") : t("recentProjectsEmpty")}
        </p>
      ) : (
        <div className="flex flex-col gap-0.5">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/studio/editor?project=${project.id}`}
              className={cn(
                "flex h-9 items-center rounded-md px-2.5 text-[13px] font-medium transition-colors",
                "text-muted-foreground hover:bg-background/70 hover:text-foreground dark:hover:bg-muted/50",
              )}
            >
              <span className="min-w-0 truncate">
                {project.title || tc("untitledCarousel")}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
