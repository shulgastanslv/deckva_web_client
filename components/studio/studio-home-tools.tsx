import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right";
import { Button } from "@/components/ui/button";
import { RunKind } from "@/lib/studio/chat-types";

const mediaTools = [
  RunKind.Carousel,
  RunKind.Presentation,
  RunKind.Ad,
  RunKind.Reel,
  RunKind.Text,
  RunKind.Image,
  RunKind.Video,
] as const;

const toolArt: Record<(typeof mediaTools)[number], string> = {
  carousel: "carousel",
  presentation: "carousel",
  ad: "image",
  reel: "video",
  text: "carousel",
  image: "image",
  video: "video",
};
const tileClass =
  "group flex min-w-0 flex-col items-start gap-2.5 rounded-md bg-muted/35 px-3 py-3.5 text-left text-[14px] font-normal text-foreground transition-colors hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 @min-[32rem]:items-center @min-[32rem]:px-1 @min-[32rem]:py-2 @min-[32rem]:text-center @min-[32rem]:text-[13px] @min-[64rem]:flex-row @min-[64rem]:px-2 @min-[64rem]:text-left @min-[70rem]:gap-3";

function ToolArt({ name }: { name: string }) {
  return (
    <span className="size-16 shrink-0 overflow-hidden rounded-md @min-[32rem]:size-12 @min-[70rem]:size-14">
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
  onGenerate,
  onCreateSkill,
}: {
  disabled: boolean;
  onGenerate: (kind: RunKind) => void;
  onCreateSkill: () => void;
}) {
  const t = useTranslations("studio.home");
  const nav = useTranslations("studio.nav");
  const commands = useTranslations("infinity.generate.commands");

  return (
    <div className="@container mx-auto mt-6 w-full max-w-[88rem] sm:mt-4">
      <section aria-label={t("tools.title")}>
        <h2 className="mb-3 text-left text-lg font-semibold tracking-tight sm:text-base">{t("tools.title")}</h2>
        <div className="grid grid-cols-2 gap-2.5 @min-[32rem]:grid-cols-3 @min-[32rem]:gap-2 @min-[44rem]:grid-cols-5 @min-[70rem]:gap-3">
          {mediaTools.map((kind) => (
            <button
              key={kind}
              type="button"
              className={tileClass}
              disabled={disabled}
              onClick={() => onGenerate(kind)}
            >
              <ToolArt name={toolArt[kind]} />
              {t(`tools.${kind}`)}
            </button>
          ))}
          <button type="button" className={tileClass} disabled={disabled} onClick={onCreateSkill}>
            <ToolArt name="skill" />
            {commands("skillCreator")}
          </button>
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

      <section className="relative mt-5 overflow-hidden rounded-2xl bg-[#f1ebf9] text-foreground dark:bg-muted/20 @min-[44rem]:mt-6 @min-[44rem]:flex @min-[44rem]:min-h-[17cqw] @min-[44rem]:items-center">
        <div className="relative z-10 px-5 pt-6 text-left @min-[44rem]:w-[52%] @min-[44rem]:max-w-xl @min-[44rem]:px-7 @min-[44rem]:py-6 @min-[64rem]:px-9">
          <h2 className="text-balance text-[22px] leading-tight font-semibold tracking-tight @min-[56rem]:text-2xl">
            {t("library.title")}
          </h2>
          <p className="mt-2 max-w-md text-pretty text-[15px] leading-relaxed text-foreground/75 @min-[64rem]:text-sm">
            {t("library.body")}
          </p>
          <Button
            type="button"
            disabled={disabled}
            onClick={() => onGenerate(RunKind.Carousel)}
            className="mt-4 border-none bg-foreground text-background hover:bg-foreground/90"
          >
            {t("library.action")}
            <ArrowUpRightIcon className="size-5 stroke-[1.5]" />
          </Button>
        </div>
        <Image
          src="/studio/home/library.webp"
          alt=""
          width={1280}
          height={518}
          unoptimized
          className="pointer-events-none w-full mask-t-from-85% select-none @min-[44rem]:absolute @min-[44rem]:inset-y-0 @min-[44rem]:right-0 @min-[44rem]:h-full @min-[44rem]:w-[52%] @min-[44rem]:object-cover @min-[44rem]:mask-t-from-100% @min-[44rem]:mask-l-from-90% @min-[64rem]:w-[55%]"
        />
      </section>
    </div>
  );
}
