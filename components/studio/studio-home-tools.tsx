import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right";
import { TelegramIcon, ThreadsIcon } from "@/components/landing/brand-icons";
import { Button } from "@/components/ui/button";
import { SOCIAL_LINKS } from "@/lib/social";
import { RunKind } from "@/lib/studio/chat-types";

const mediaTools = [
  RunKind.Carousel,
  RunKind.Presentation,
  RunKind.Ad,
  RunKind.Reel,
  RunKind.Image,
  RunKind.Text,
  RunKind.Video,
] as const;

export const homeToolsGridClass =
  "grid grid-cols-3 gap-2 @min-[64rem]:grid-cols-9 @min-[70rem]:gap-3";

const tileClass =
  "group flex min-w-0 flex-col items-center gap-2 rounded-md bg-muted/35 px-1 py-2 text-center text-[13px] font-normal wrap-anywhere text-foreground transition-colors hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 aria-pressed:bg-primary/10 aria-pressed:text-primary @min-[34rem]:@max-[64rem]:flex-row @min-[34rem]:@max-[64rem]:px-3 @min-[34rem]:@max-[64rem]:text-left";

function ToolArt({ name }: { name: RunKind | "brand" | "assets" }) {
  return (
    <span className="size-12 shrink-0 overflow-hidden rounded-md @min-[70rem]:size-14">
      <Image
        src={`/studio/home/${name}.webp`}
        alt=""
        width={56}
        height={56}
        unoptimized
        className="size-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-110"
      />
    </span>
  );
}

export function StudioHomeTools({
  disabled,
  activeKind,
  onSelectFormat,
}: {
  disabled: boolean;
  activeKind: RunKind | null;
  onSelectFormat: (kind: RunKind | null) => void;
}) {
  const t = useTranslations("studio.home");
  const nav = useTranslations("studio.nav");

  return (
    <div className="@container mx-auto mt-6 w-full max-w-[88rem] sm:mt-4">
      <section aria-label={t("tools.title")}>
        <h2 className="mb-3 text-left text-lg font-semibold tracking-tight sm:text-base">{t("tools.title")}</h2>
        <div className={homeToolsGridClass}>
          {mediaTools.map((kind) => (
            <button
              key={kind}
              type="button"
              className={tileClass}
              disabled={disabled}
              aria-pressed={activeKind === kind}
              onClick={() => onSelectFormat(activeKind === kind ? null : kind)}
            >
              <ToolArt name={kind} />
              {t(`tools.${kind}`)}
            </button>
          ))}
          <Link href="/studio/brand-kit" className={tileClass}>
            <ToolArt name="brand" />
            {nav("brandKit")}
          </Link>
          <Link href="/studio/assets" className={tileClass}>
            <ToolArt name="assets" />
            {nav("assets")}
          </Link>
        </div>
      </section>

      <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
        {t("mcpNote")}{" "}
        <Link href="/studio/mcp" className="text-foreground underline-offset-2 hover:underline">
          {t("mcpAction")}
        </Link>
      </p>

      <section className="relative mt-5 overflow-hidden rounded-md bg-[#f6f12d] text-foreground dark:bg-[#1b1b19] @min-[44rem]:mt-6 @min-[44rem]:flex @min-[44rem]:min-h-[22cqw] @min-[44rem]:items-center">
        <div className="px-4 py-6 text-left @min-[44rem]:w-[54%] @min-[44rem]:px-[3cqw]">
          <h2 className="text-[clamp(1.375rem,6cqw,2.5rem)] leading-[1.15] font-black tracking-[-0.055em] uppercase @min-[44rem]:text-[3.1cqw]">
            {t.rich("social.title", {
              brand: (name) => (
                <span className="inline-block -rotate-3 bg-foreground px-[0.16em] text-[#f6f12d] dark:bg-[#f6f12d] dark:text-background">
                  {name}
                </span>
              ),
            })}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-snug font-medium text-pretty @min-[64rem]:text-base">
            {t("social.body")}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button
              asChild
              className="border-none bg-foreground font-semibold text-background hover:bg-foreground/85 focus-visible:ring-foreground/50"
            >
              <Link href={SOCIAL_LINKS.threads} target="_blank" rel="noopener noreferrer">
                <ThreadsIcon className="size-5" />
                Threads
                <ArrowUpRightIcon aria-hidden className="hidden size-3.5 stroke-[1.5] @min-[21rem]:block" />
              </Link>
            </Button>
            <Button
              asChild
              className="border-none bg-blue-700 font-semibold text-white hover:bg-blue-800 focus-visible:ring-foreground/50 dark:bg-blue-600 dark:hover:bg-blue-700"
            >
              <Link href={SOCIAL_LINKS.telegram} target="_blank" rel="noopener noreferrer">
                <TelegramIcon className="size-5" />
                Telegram
                <ArrowUpRightIcon aria-hidden className="hidden size-3.5 stroke-[1.5] @min-[21rem]:block" />
              </Link>
            </Button>
          </div>
        </div>
        <Image
          src="/studio/home/social-collage.webp"
          alt=""
          width={1280}
          height={720}
          unoptimized
          className="pointer-events-none object-cover select-none @max-[44rem]:-ml-[6%] @max-[44rem]:h-[52cqw] @max-[44rem]:w-[106%] @max-[44rem]:max-w-none @min-[44rem]:absolute @min-[44rem]:inset-y-0 @min-[44rem]:right-0 @min-[44rem]:h-full @min-[44rem]:w-[46%]"
        />
      </section>
    </div>
  );
}
