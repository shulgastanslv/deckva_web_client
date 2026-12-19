"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  getPublicFeedItem,
  unpublishPublicWork,
  updatePublicWork,
  type PublicFeedItem,
} from "@/actions/public-feed";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useInvalidateStudioQueries } from "@/lib/studio/query-hooks";

export function PublicWorkOwner({
  item,
  onUpdated,
  onUnpublished,
  onOpenEditor,
  onMakeVersion,
}: {
  item: PublicFeedItem;
  onUpdated: (item: PublicFeedItem) => void;
  onUnpublished: () => void;
  onOpenEditor: () => void;
  onMakeVersion: () => void;
}) {
  const t = useTranslations("studio.workViewer");
  const tc = useTranslations("common");
  const invalidate = useInvalidateStudioQueries();
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description ?? "");
  const [details, setDetails] = useState(item.details ?? "");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setTitle(item.title);
    setDescription(item.description ?? "");
    setDetails(item.details ?? "");
    let cancelled = false;
    void getPublicFeedItem({ kind: item.kind, id: item.id }).then((result) => {
      if (cancelled || result.success === false) return;
      setTitle(result.item.title);
      setDescription(result.item.description ?? "");
      setDetails(result.item.details ?? "");
    });
    return () => {
      cancelled = true;
    };
  }, [item.id, item.kind, item.title, item.description, item.details]);

  const save = async () => {
    const nextTitle = title.trim();
    if (nextTitle.length < 1) {
      toast.error(t("titleRequired"));
      return;
    }
    setBusy(true);
    try {
      const result = await updatePublicWork({
        kind: item.kind,
        id: item.id,
        title: nextTitle,
        description: description.trim() || null,
        details: details.trim() || null,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      onUpdated({
        ...item,
        title: result.title,
        description: result.description,
        details: result.details,
      });
      void invalidate.publicFeed();
      toast.success(t("saved"));
    } finally {
      setBusy(false);
    }
  };

  const unpublish = async () => {
    setBusy(true);
    try {
      const result = await unpublishPublicWork({
        kind: item.kind,
        id: item.id,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      toast.success(t("unpublished"));
      void invalidate.publicFeed();
      onUnpublished();
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside className="flex min-h-0 w-full shrink-0 flex-col md:w-[22.5rem]">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-5 pb-4 sm:px-5">
        <h3 className="pr-8 text-[16px] font-semibold tracking-tight text-foreground">
          {t("manageTitle")}
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          {item.canvasId ? t("manageHint") : t("manageAssetHint")}
        </p>

        <label className="mt-5 block text-[13px] font-normal text-foreground">
          {t("renameLabel")}
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-1.5"
          />
        </label>

        <label className="mt-4 block text-[13px] font-normal text-foreground">
          {t("descriptionLabel")}
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={t("descriptionPlaceholder")}
            className="mt-1.5 min-h-20 rounded-md border-none bg-muted/50 px-3.5 py-2.5 text-[13px] shadow-none focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring/20"
          />
        </label>

        <label className="mt-4 block text-[13px] font-normal text-foreground">
          {t("detailsLabel")}
          <Textarea
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            placeholder={t("detailsPlaceholder")}
            className="mt-1.5 min-h-16 rounded-md border-none bg-muted/50 px-3.5 py-2.5 text-[13px] shadow-none focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring/20"
          />
        </label>
      </div>

      <div className="flex shrink-0 flex-col gap-2 px-4 pb-4 sm:px-5">
        <Button type="button" className="w-full" disabled={busy} onClick={() => void save()}>
          {busy ? (
            <>
              <Loader2 className="size-5 animate-spin stroke-[1.5]" />
              {t("saving")}
            </>
          ) : (
            tc("save")
          )}
        </Button>
        {item.canvasId ? (
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            disabled={busy}
            onClick={onOpenEditor}
          >
            {t("updateFromEditor")}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          disabled={busy}
          onClick={onMakeVersion}
        >
          {t("makeVersion")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          disabled={busy}
          onClick={() => void unpublish()}
        >
          {t("unpublish")}
        </Button>
      </div>
    </aside>
  );
}
