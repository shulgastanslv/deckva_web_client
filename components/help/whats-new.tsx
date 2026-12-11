"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { HelpShell } from "@/components/help/help-shell";
import { Button } from "@/components/ui/button";
import type { PublicNewsItem } from "@/lib/news/public";
import { armTourForce, writeTourStepIndex } from "@/lib/studio/tour";
import { SUPPORT_EMAIL, supportMailto } from "@/lib/support";
import { cn } from "@/lib/utils";

function formatDate(iso: string, locale: string) {
  try {
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function WhatsNew({ items }: { items: PublicNewsItem[] }) {
  const t = useTranslations("help");
  const locale = useLocale();
  const router = useRouter();

  const startTour = () => {
    armTourForce();
    writeTourStepIndex(0);
    router.push("/studio?playNow=1");
  };

  return (
    <HelpShell backHref="/studio">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
        {t("whatsNewTitle")}
      </h1>
      <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
        {t("whatsNewIntro")}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button type="button" onClick={startTour}>
          {t("takeTour")}
        </Button>
        <Button asChild variant="secondary">
          <Link href="/help">{t("linkHelpCenter")}</Link>
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 space-y-3">
          {(["studioHome", "templates", "helpFab"] as const).map((key) => (
            <article
              key={key}
              className="rounded-2xl bg-muted/40 px-4 py-4 sm:px-5"
            >
              <h2 className="text-[15px] font-semibold text-foreground">
                {t(`highlights.${key}.title`)}
              </h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
                {t(`highlights.${key}.body`)}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <ul className="mt-10 space-y-4">
          {items.map((item) => (
            <li key={item.id}>
              <article
                className={cn(
                  "overflow-hidden rounded-2xl bg-muted/40",
                  item.cover ? "pb-4" : "px-4 py-4 sm:px-5",
                )}
              >
                {item.cover ? (
                  // Data-URL covers from admin desk (same pattern as notifications).
                  <img
                    src={item.cover}
                    alt=""
                    className="mb-4 aspect-[16/8] w-full object-cover"
                  />
                ) : null}
                <div className={item.cover ? "px-4 sm:px-5" : undefined}>
                  <p className="text-[12px] text-muted-foreground">
                    {formatDate(item.createdAt, locale)}
                    {item.authorName ? ` · ${item.authorName}` : null}
                  </p>
                  <h2 className="mt-1 text-[15px] font-semibold text-foreground">
                    {item.title}
                  </h2>
                  {item.excerpt.trim() ? (
                    <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
                      {item.excerpt}
                    </p>
                  ) : null}
                  {item.body.trim() &&
                  item.body.trim() !== item.excerpt.trim() ? (
                    <p className="mt-2 whitespace-pre-wrap text-[14px] leading-relaxed text-foreground/90">
                      {item.body}
                    </p>
                  ) : null}
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-10 rounded-2xl bg-muted/40 px-4 py-5 sm:px-5">
        <h2 className="text-[15px] font-semibold text-foreground">
          {t("supportTitle")}
        </h2>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
          {t("supportBody")}
        </p>
        <a
          href={supportMailto(t("mailSubject"))}
          className="mt-3 inline-flex text-[14px] font-normal text-foreground underline underline-offset-4 transition-colors hover:text-foreground/80"
        >
          {SUPPORT_EMAIL}
        </a>
      </section>
    </HelpShell>
  );
}
