"use client";

import { usePathname, useRouter } from "next/navigation";

import { LOGO_PATH_BACK, LOGO_PATH_FRONT } from "@/components/logo/logo-paths";
import { Snowfall } from "@/components/effects/snowfall";
import { cn } from "@/lib/utils";

interface LogoProps {
  width: number;
  height: number;
  className?: string;
  href?: string;
}

/**
 * Snowfall reads each SVG path at full opacity (≥0.5). Fade the back plate with
 * a solid muted fill — not CSS opacity — so snow can cap both shapes.
 */
function LogoMark({
  width,
  height,
  className,
  href,
  backClassName,
  frontClassName,
}: LogoProps & {
  backClassName: string;
  frontClassName: string;
}) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Snowfall intensity={1.35} spread={1.85} className="overflow-hidden">
      <svg
        key={pathname}
        width={width}
        height={height}
        viewBox="0 0 24 24"
        fill="none"
        onClick={(event) => {
          event.preventDefault();
          if (!href || href.startsWith("file:")) return;
          router.push(href.startsWith("/") ? href : "/");
        }}
        xmlns="http://www.w3.org/2000/svg"
        className={cn(
          "logo-enter cursor-pointer transition-transform duration-300 ease-in-out hover:rotate-6",
          className,
        )}
        aria-hidden
      >
        <path
          className={backClassName}
          fill="currentColor"
          stroke="currentColor"
          d={LOGO_PATH_BACK}
        />
        <path
          className={frontClassName}
          fill="currentColor"
          stroke="currentColor"
          d={LOGO_PATH_FRONT}
        />
      </svg>
    </Snowfall>
  );
}

export function WhiteLogo({
  width,
  height,
  className,
  href = "/",
}: LogoProps) {
  return (
    <LogoMark
      width={width}
      height={height}
      className={className}
      href={href}
      backClassName="text-white/70"
      frontClassName="text-white"
    />
  );
}

export default function Logo({
  width,
  height,
  className,
  href = "/",
}: LogoProps) {
  return (
    <LogoMark
      width={width}
      height={height}
      className={className}
      href={href}
      // muted-foreground stays opaque (≥0.5) so snowfall keeps the back plate.
      backClassName="text-muted-foreground"
      frontClassName="text-foreground"
    />
  );
}
