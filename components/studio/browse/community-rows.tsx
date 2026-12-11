"use client";

import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "motion/react";

import type { CommunityProjectListItem } from "@/actions/community";
import { CommunityLikeButton } from "@/components/studio/browse/community-like-button";
import { StudioProjectOwner } from "@/components/studio/browse/studio-project-owner";
import { StudioProjectThumb } from "@/components/studio/browse/studio-project-thumb";
import { StudioBadge } from "@/components/studio/ui/studio-badge";
import { TopTemplateBadge } from "@/components/studio/ui/top-template-badge";
import { isTopTemplate } from "@/lib/community/top-template";

const ease = [0.22, 1, 0.36, 1] as const;

function CommunityRow({
  item,
  appearIndex,
  onOpen,
}: {
  item: CommunityProjectListItem;
  appearIndex: number;
  onOpen: (id: string) => void;
}) {
  const t = useTranslations("studio.browse");
  const tPreview = useTranslations("studio.communityPreview");
  const reduce = useReducedMotion();

  return (
    <motion.tr
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: reduce ? 0 : Math.min(appearIndex * 0.035, 0.35),
        ease,
      }}
      className="group cursor-pointer border-b border-border/40 transition-colors last:border-b-0 hover:bg-muted/40"
      onClick={() => onOpen(item.id)}
    >
      <td className="min-w-0 py-2.5 pr-3 pl-2 align-middle">
        <div className="flex min-w-0 max-w-full items-center gap-3 text-left">
          <StudioProjectThumb project={item} />
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate text-[15px] font-medium tracking-tight text-foreground">
              {item.title}
            </span>
            {isTopTemplate(item.likeCount) ? (
              <TopTemplateBadge label={tPreview("topTemplate")} />
            ) : null}
            {item.category ? <StudioBadge>{item.category}</StudioBadge> : null}
          </span>
        </div>
      </td>

      <td className="hidden py-2.5 pr-3 align-middle md:table-cell">
        <StudioProjectOwner
          name={item.authorName ?? t("creator")}
          image={item.authorImage}
          verified={item.authorIsAdmin}
        />
      </td>

      <td className="hidden py-2.5 pr-3 align-middle text-[13px] text-muted-foreground md:table-cell">
        {t("slidesCount", { n: item.slideCount })}
      </td>

      <td className="hidden py-2.5 pr-3 align-middle text-[13px] text-muted-foreground md:table-cell">
        {item.aspectRatio}
      </td>

      <td className="py-2.5 pr-2 align-middle" onClick={(event) => event.stopPropagation()}>
        <CommunityLikeButton
          projectId={item.id}
          liked={item.liked}
          count={item.likeCount}
          className="h-8 bg-transparent px-1.5 hover:bg-muted/40 dark:bg-transparent"
        />
      </td>
    </motion.tr>
  );
}

export function CommunityRows({
  items,
  onOpen,
}: {
  items: CommunityProjectListItem[];
  onOpen: (id: string) => void;
}) {
  const t = useTranslations("studio.browse");

  return (
    <div className="w-full min-w-0 overflow-x-auto">
      <table className="w-full border-collapse text-left md:table-fixed">
        <colgroup>
          <col />
          <col />
          <col />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr className="border-b border-border/50 text-[12px] text-muted-foreground">
            <th className="py-2 pr-3 pl-2 font-normal" scope="col">
              {t("colName")}
            </th>
            <th className="hidden w-[12rem] py-2 pr-3 font-normal md:table-cell" scope="col">
              {t("colCreatedBy")}
            </th>
            <th className="hidden w-[7rem] py-2 pr-3 font-normal md:table-cell" scope="col">
              {t("colSlides")}
            </th>
            <th className="hidden w-[5.5rem] py-2 pr-3 font-normal md:table-cell" scope="col">
              {t("colRatio")}
            </th>
            <th className="w-[5.5rem] py-2 pr-2 font-normal" scope="col">
              {t("colLikes")}
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <CommunityRow
              key={item.id}
              item={item}
              appearIndex={index}
              onOpen={onOpen}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
