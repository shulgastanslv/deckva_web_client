"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  listRecentChats,
  type RecentChatSessionDto,
} from "@/actions/chat";
import {
  GammaPageShell,
  gammaMainPad,
  gammaMobileTitle,
  gammaSideTitle,
} from "@/components/studio/ui/gamma-page-shell";
import { StudioEmptyState } from "@/components/studio/ui/studio-empty-state";
import { Button } from "@/components/ui/button";

function chatHref(session: RecentChatSessionDto) {
  return `/studio/editor?canvas=${encodeURIComponent(session.canvasId)}&chat=${encodeURIComponent(session.id)}`;
}

export function StudioChatsPage() {
  const t = useTranslations("studio.chatsPage");
  const tc = useTranslations("common");
  const locale = useLocale();
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const [sessions, setSessions] = useState<RecentChatSessionDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!signedIn) {
      setSessions([]);
      setFailed(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    void listRecentChats({ take: 60 }).then((result) => {
      if (cancelled) return;
      if (result.success === false) {
        toast.error(result.error);
        setFailed(true);
        setSessions([]);
        setLoading(false);
        return;
      }
      setSessions(result.sessions);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  return (
    <GammaPageShell
      mobileNavLabel={t("title")}
      mobileBar={<h1 className={gammaMobileTitle}>{t("title")}</h1>}
      sidebar={
        <>
          <h1 className={gammaSideTitle}>{t("title")}</h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground md:mt-2">
            {t("subtitle")}
          </p>
        </>
      }
    >
      <div className={gammaMainPad}>
        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
        ) : loading ? (
          <p className="text-[14px] text-muted-foreground">{tc("loading")}</p>
        ) : failed ? (
          <StudioEmptyState
            illustration="chats"
            title={t("empty")}
            description={tc("somethingWentWrong")}
            action={
              <Button
                type="button"
                variant="secondary"
                className="w-full sm:w-auto"
                onClick={() => {
                  setLoading(true);
                  setFailed(false);
                  void listRecentChats({ take: 60 }).then((result) => {
                    if (result.success === false) {
                      toast.error(result.error);
                      setFailed(true);
                      setLoading(false);
                      return;
                    }
                    setSessions(result.sessions);
                    setLoading(false);
                  });
                }}
              >
                {tc("tryAgain")}
              </Button>
            }
          />
        ) : sessions.length === 0 ? (
          <StudioEmptyState
            illustration="chats"
            title={t("empty")}
            description={t("emptyHint")}
            action={
              <Button asChild variant="secondary" className="w-full sm:w-auto">
                <Link href="/studio">{tc("openStudio")}</Link>
              </Button>
            }
          />
        ) : (
          <ul className="flex flex-col divide-y divide-border/40">
            {sessions.map((session) => {
              const title = session.title.trim() || t("untitled");
              const canvas =
                session.canvasTitle.trim() || tc("untitledCarousel");
              return (
                <li key={session.id}>
                  <Link
                    href={chatHref(session)}
                    className="flex min-h-14 items-center justify-between gap-3 px-1 py-3.5 transition-colors active:bg-muted/40 sm:min-h-12 sm:gap-4 sm:rounded-md sm:px-2 sm:hover:bg-muted/40"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] text-foreground sm:text-[14px]">
                        {title}
                      </span>
                      <span className="mt-0.5 block truncate text-[12px] text-muted-foreground">
                        {canvas}
                      </span>
                    </span>
                    <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">
                      {new Date(session.updatedAt).toLocaleDateString(locale, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </GammaPageShell>
  );
}
