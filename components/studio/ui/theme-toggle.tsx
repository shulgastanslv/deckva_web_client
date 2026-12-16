"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { MoonIcon as Moon } from "@/components/icons/moon";
import { SunIcon as Sun } from "@/components/icons/sun";

import { cn } from "@/lib/utils";

type ThemeToggleProps = {
  className?: string;
  /** Match infinity header chrome surface. */
  surfaceClassName?: string;
};

/** Soft-rect segmented light / dark control (two themes). */
export function ThemeToggle({ className, surfaceClassName }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const t = useTranslations("common");

  useEffect(() => {
    setMounted(true);
  }, []);

  const dark = mounted && resolvedTheme === "dark";

  return (
    <div
      role="group"
      aria-label={t("theme")}
      className={cn(
        "inline-flex h-10 items-center gap-0.5 rounded-md p-0.5",
        surfaceClassName || "bg-muted/40",
        className,
      )}
    >
      <button
        type="button"
        aria-label={t("switchToLightTheme")}
        aria-pressed={mounted ? !dark : undefined}
        title={t("light")}
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-md transition-colors",
          "text-muted-foreground hover:text-foreground",
          mounted && !dark
            ? "bg-background text-foreground shadow-none"
            : "hover:bg-background/60",
        )}
        onClick={() => setTheme("light")}
      >
        <Sun className="size-4 stroke-[1.5]" />
      </button>
      <button
        type="button"
        aria-label={t("switchToDarkTheme")}
        aria-pressed={mounted ? dark : undefined}
        title={t("dark")}
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-md transition-colors",
          "text-muted-foreground hover:text-foreground",
          mounted && dark
            ? "bg-background text-foreground shadow-none"
            : "hover:bg-background/60",
        )}
        onClick={() => setTheme("dark")}
      >
        <Moon className="size-4 stroke-[1.5]" />
      </button>
    </div>
  );
}