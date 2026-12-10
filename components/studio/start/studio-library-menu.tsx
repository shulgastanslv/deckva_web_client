"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";

import {
  type CommunityAspectId,
  type CommunityLengthId,
  type CommunitySortId,
} from "@/lib/community/categories";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type LibraryFilters = {
  category?: string;
  aspect?: CommunityAspectId;
  length?: CommunityLengthId;
  sort?: CommunitySortId;
};

const itemClass =
  "cursor-pointer rounded-md px-3 py-2.5 text-[13px] font-normal focus:bg-muted/50";

const subTriggerClass =
  "cursor-pointer gap-2.5 rounded-md px-3 py-2.5 text-[13px] font-normal focus:bg-muted/50 data-[state=open]:bg-muted/50";

const menuWidth = "w-[min(15rem,calc(100vw-1.5rem))] rounded-2xl p-1.5";

export function communityLibraryHref(filters: LibraryFilters = {}): string {
  const params = new URLSearchParams();
  if (filters.category && filters.category !== "all") {
    params.set("category", filters.category);
  }
  if (filters.aspect && filters.aspect !== "all") {
    params.set("aspect", filters.aspect);
  }
  if (filters.length && filters.length !== "all") {
    params.set("length", filters.length);
  }
  if (filters.sort && filters.sort !== "newest") {
    params.set("sort", filters.sort);
  }
  const query = params.toString();
  return query ? `/studio/community?${query}` : "/studio/community";
}

const CATEGORY_GROUPS = [
  {
    id: "social",
    labelKey: "libraryGroupSocial" as const,
    items: ["Instagram", "Threads", "Social media", "Content"] as const,
  },
  {
    id: "business",
    labelKey: "libraryGroupBusiness" as const,
    items: ["Business", "Marketing", "Startup", "Sales", "SaaS"] as const,
  },
  {
    id: "craft",
    labelKey: "libraryGroupCraft" as const,
    items: ["Design", "AI", "Tech", "Education", "Personal brand"] as const,
  },
] as const;

const ASPECT_SHORTCUTS: Array<{
  id: CommunityAspectId;
  labelKey: "ratioPortrait" | "ratioSquare" | "ratioStory";
}> = [
  { id: "4:5", labelKey: "ratioPortrait" },
  { id: "1:1", labelKey: "ratioSquare" },
  { id: "9:16", labelKey: "ratioStory" },
];

const LENGTH_SHORTCUTS: Array<{
  id: CommunityLengthId;
  labelKey: "lengthShort" | "lengthMedium" | "lengthLong";
}> = [
  { id: "short", labelKey: "lengthShort" },
  { id: "medium", labelKey: "lengthMedium" },
  { id: "long", labelKey: "lengthLong" },
];

const SORT_SHORTCUTS: Array<{
  id: CommunitySortId;
  labelKey: "sortLikes" | "sortNewest" | "sortUpdated";
}> = [
  { id: "likes", labelKey: "sortLikes" },
  { id: "newest", labelKey: "sortNewest" },
  { id: "updated", labelKey: "sortUpdated" },
];

export function StudioLibraryMenu({
  className,
  align = "end",
  triggerClassName,
}: {
  className?: string;
  align?: "start" | "center" | "end";
  triggerClassName?: string;
}) {
  const t = useTranslations("studio.templateSuggest");
  const tb = useTranslations("studio.browse");
  const router = useRouter();

  const go = (filters: LibraryFilters, action: string) => {
    trackEvent("studio_template_suggest", {
      action,
      ...filters,
    });
    router.push(communityLibraryHref(filters));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="secondary"
          size="sm"
          className={cn(
            "shrink-0 gap-1.5 rounded-md border-none bg-muted/25 px-2.5 text-[13px] font-normal text-muted-foreground shadow-none hover:bg-muted/50 hover:text-foreground data-[state=open]:bg-muted/50 data-[state=open]:text-foreground sm:px-3",
            triggerClassName,
            className,
          )}
        >
          {t("browse")}
          <ChevronDown className="size-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={align}
        sideOffset={8}
        className={menuWidth}
      >
        <DropdownMenuItem
          className={itemClass}
          onClick={() => go({}, "browse_all")}
        >
          {t("browseAll")}
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-1 bg-border/50" />

        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={subTriggerClass}>
            <span className="flex-1 text-left">{tb("sort")}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={8}
            collisionPadding={12}
            className={menuWidth}
          >
            {SORT_SHORTCUTS.map((item) => (
              <DropdownMenuItem
                key={item.id}
                className={itemClass}
                onClick={() => go({ sort: item.id }, `browse_${item.id}`)}
              >
                {tb(item.labelKey)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        {CATEGORY_GROUPS.map((group) => (
          <DropdownMenuSub key={group.id}>
            <DropdownMenuSubTrigger className={subTriggerClass}>
              <span className="flex-1 text-left">{t(group.labelKey)}</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent
              sideOffset={8}
              collisionPadding={12}
              className={menuWidth}
            >
              {group.items.map((category) => (
                <DropdownMenuItem
                  key={category}
                  className={itemClass}
                  onClick={() =>
                    go({ category, sort: "likes" }, "browse_category")
                  }
                >
                  {category}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        ))}

        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={subTriggerClass}>
            <span className="flex-1 text-left">{t("libraryFormats")}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={8}
            collisionPadding={12}
            className={menuWidth}
          >
            {ASPECT_SHORTCUTS.map((item) => (
              <DropdownMenuItem
                key={item.id}
                className={itemClass}
                onClick={() =>
                  go({ aspect: item.id, sort: "likes" }, "browse_aspect")
                }
              >
                <span className="flex w-full items-center justify-between gap-3">
                  <span>{tb(item.labelKey)}</span>
                  <span className="text-[11px] text-muted-foreground">
                    {item.id}
                  </span>
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={subTriggerClass}>
            <span className="flex-1 text-left">{tb("length")}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            sideOffset={8}
            collisionPadding={12}
            className={menuWidth}
          >
            {LENGTH_SHORTCUTS.map((item) => (
              <DropdownMenuItem
                key={item.id}
                className={itemClass}
                onClick={() =>
                  go({ length: item.id, sort: "likes" }, "browse_length")
                }
              >
                {tb(item.labelKey)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Plain link for empty-state CTAs that still land in the library. */
export function StudioLibraryLink({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  const t = useTranslations("studio.templateSuggest");
  return (
    <Link
      href={communityLibraryHref()}
      onClick={() =>
        trackEvent("studio_template_suggest", { action: "browse_empty" })
      }
      className={className}
    >
      {children ?? t("browse")}
    </Link>
  );
}
