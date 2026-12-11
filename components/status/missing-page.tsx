import Link from "next/link";

import Logo from "@/components/logo/logo";
import { cn } from "@/lib/utils";

/** Full-bleed status page — quiet big type, no glyph distortion. */
export function MissingPage({
  title,
  description,
  homeHref,
  homeLabel,
  code = "404",
  className,
}: {
  title: string;
  description: string;
  homeHref: string;
  homeLabel: string;
  /** Giant display mark — usually `404`. */
  code?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-dvh flex-col bg-background text-foreground",
        className,
      )}
    >
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-5 sm:px-10 lg:px-14">
        <Logo width={36} height={36} href={homeHref} className="shrink-0" />
        <Link
          href={homeHref}
          className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        >
          {homeLabel}
        </Link>
      </header>

      <main className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end overflow-hidden px-6 pb-16 pt-10 sm:px-10 sm:pb-20 lg:px-14 lg:pb-24">
        <p
          aria-hidden
          className={cn(
            "status-display-mark pointer-events-none select-none font-semibold tracking-tighter",
            "text-[clamp(7rem,32vw,18rem)] leading-[0.8]",
            "text-foreground/[0.06] dark:text-foreground/[0.08]",
          )}
        >
          {code}
        </p>

        <div className="relative z-10 mt-2 max-w-xl space-y-5 sm:-mt-6 sm:space-y-6 md:-mt-10">
          <h1
            className={cn(
              "text-balance font-semibold tracking-tighter text-foreground",
              "text-[clamp(2.25rem,6vw,4rem)] leading-[1.02]",
            )}
          >
            {title}
          </h1>
          <p className="max-w-md text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
          <Link
            href={homeHref}
            className={cn(
              "inline-flex h-10 items-center rounded-md bg-muted/40 px-3.5 text-[13px] font-normal text-foreground",
              "transition-colors hover:bg-muted/60",
            )}
          >
            {homeLabel}
          </Link>
        </div>
      </main>
    </div>
  );
}
