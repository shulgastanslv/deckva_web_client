"use client";

import { useTranslations } from "next-intl";

import { MarketingTopbar } from "@/components/landing/marketing-topbar";
import { landSerif } from "@/components/landing/landing-shell";
import { cn } from "@/lib/utils";

const TERMS_SECTIONS = [
  { id: "service", keys: ["service1", "service2"] },
  { id: "accounts", keys: ["accounts1", "accounts2"] },
  { id: "yourWork", keys: ["yourWork1", "yourWork2", "yourWork3"] },
  {
    id: "acceptableUse",
    keys: [
      "acceptableUse1",
      "acceptableUse2",
      "acceptableUse3",
      "acceptableUse4",
      "acceptableUse5",
    ],
  },
  {
    id: "googleCompliance",
    keys: [
      "googleCompliance1",
      "googleCompliance2",
      "googleCompliance3",
      "googleCompliance4",
    ],
  },
  { id: "otherServices", keys: ["otherServices1", "otherServices2", "otherServices3"] },
  { id: "saving", keys: ["saving1", "saving2"] },
  { id: "ending", keys: ["ending1"] },
  { id: "liability", keys: ["liability1"] },
  { id: "changes", keys: ["changes1"] },
] as const;

const PRIVACY_SECTIONS = [
  { id: "who", keys: ["who1"] },
  { id: "account", keys: ["account1", "account2", "account3"] },
  { id: "projects", keys: ["projects1", "projects2"] },
  {
    id: "googleApis",
    keys: [
      "googleApis1",
      "googleApis2",
      "googleApis3",
      "googleApis4",
      "googleApis5",
      "googleApis6",
    ],
  },
  { id: "session", keys: ["session1", "session2"] },
  { id: "news", keys: ["news1"] },
  { id: "processors", keys: ["processors1", "processors2"] },
  { id: "retention", keys: ["retention1", "retention2"] },
  { id: "choices", keys: ["choices1", "choices2"] },
  { id: "children", keys: ["children1"] },
  { id: "security", keys: ["security1", "security2"] },
] as const;

export function LegalDocument({ kind }: { kind: "terms" | "privacy" }) {
  const t = useTranslations("dialogs.legal");
  const sections = kind === "terms" ? TERMS_SECTIONS : PRIVACY_SECTIONS;
  const title = kind === "terms" ? t("termsTitle") : t("privacyTitle");
  const intro = kind === "terms" ? t("termsIntro") : t("privacyIntro");
  const updated = t("updated");

  return (
    <div className="min-h-dvh bg-[var(--wash-2)] text-foreground dark:bg-background">
      <MarketingTopbar />
      <article className="mx-auto max-w-[720px] px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <h1 className={cn(landSerif, "text-[2.25rem] leading-tight tracking-tight sm:text-[2.75rem]")}>
          {title}
        </h1>
        <p className="mt-3 text-[15px] text-muted-foreground">{intro}</p>
        <p className="mt-2 text-[12px] tracking-wide text-muted-foreground uppercase">
          {updated}
        </p>

        <div className="mt-12 space-y-10">
          {sections.map((section) => (
            <section key={section.id}>
              <h2 className="text-[17px] font-semibold tracking-tight">
                {t(`${kind}.sections.${section.id}`)}
              </h2>
              <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-foreground/80">
                {section.keys.map((key) => (
                  <p key={key}>
                    {t(`${kind}.body.${key}`, { date: updated })}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
