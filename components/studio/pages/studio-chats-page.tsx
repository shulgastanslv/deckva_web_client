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
  gammaSideTitle,
} from "@/components/studio/ui/gamma-page-shell";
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

  useEffect(() => {
    if (!signedIn) {
      setSessions([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void listRecentChats({ take: 40 }).then((result) => {
      if (cancelled) return;
      if (result.success === false) {
        toast.error(result.error);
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
      sidebar={
        <>
          <h1 className={gammaSideTitle}>{t("title")}</h1>
          <p className="mt-2 px-1 text-[13px] leading-relaxed text-muted-foreground">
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
        ) : sessions.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
            <p className="text-[15px] text-foreground">{t("empty")}</p>
            <p className="max-w-sm text-[13px] text-muted-foreground">
              {t("emptyHint")}
            </p>
            <Button asChild variant="secondary">
              <Link href="/studio">{tc("openStudio")}</Link>
            </Button>
          </div>
        ) : (
          <ul className="flex flex-col gap-1">
            {sessions.map((session) => {
              const title = session.title.trim() || t("untitled");
              return (
                <li key={session.id}>
                  <Link
                    href={chatHref(session)}
                    className="flex items-center justify-between gap-4 rounded-md px-3 py-3 transition-colors hover:bg-muted/40"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] text-foreground">
                        {title}
                      </span>
                      <span className="mt-0.5 block truncate text-[12px] text-muted-foreground">
                        {t("canvas")}:{" "}
                        {session.canvasTitle.trim() || tc("untitledCarousel")}
                        {" · "}
                        {new Date(session.updatedAt).toLocaleString(locale)}
                      </span>
                    </span>
                    <span className="shrink-0 text-[13px] text-muted-foreground">
                      {t("open")}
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
