"use client";

import { ArrowUndoIcon as Undo2 } from "@/components/icons/arrow-undo";
import { ArrowRedoIcon as Redo2 } from "@/components/icons/arrow-redo";
import { HomeIcon } from "@/components/icons/home";
import { ShapesIcon as Shapes } from "@/components/icons/shapes";
import { SlidersIcon as Sliders } from "@/components/icons/sliders";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { mobileGlassDock } from "@/components/studio/ui/mobile-glass";
import { useCanvasManager } from "@/context/canvas-manager";
import { cn } from "@/lib/utils";

export function EditorPhoneDock({
  libraryOpen,
  styleOpen,
  aiOpen,
  onLibrary,
  onStyle,
  onAi,
}: {
  libraryOpen: boolean;
  styleOpen: boolean;
  aiOpen: boolean;
  onLibrary: () => void;
  onStyle: () => void;
  onAi: () => void;
}) {
  const t = useTranslations("editor.panels");
  const tAi = useTranslations("editor.ai");
  const tn = useTranslations("studio.nav");
  const tc = useTranslations("common");
  const manager = useCanvasManager();

  const itemClass = (active: boolean) =>
    cn(
      "flex size-10 shrink-0 items-center justify-center rounded-md transition-colors",
      active
        ? "bg-muted/50 text-foreground"
        : "text-muted-foreground hover:bg-muted/30 hover:text-foreground",
    );

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 md:hidden">
      <nav
        aria-label={t("editor")}
        className={cn(
          "pointer-events-auto flex items-center justify-around gap-0.5 px-1.5 py-1.5",
          mobileGlassDock,
        )}
      >
        <Link
          href="/studio"
          className={itemClass(false)}
          aria-label={tn("studioHome")}
        >
          <HomeIcon className="size-5 stroke-[1.5]" />
        </Link>

        <button
          type="button"
          onClick={onLibrary}
          aria-label={t("library")}
          aria-pressed={libraryOpen}
          className={itemClass(libraryOpen)}
        >
          <Shapes className="size-5 stroke-[1.5]" active={libraryOpen} />
        </button>

        <button
          type="button"
          onClick={() => void manager?.undo()}
          aria-label={tc("undo")}
          className={itemClass(false)}
        >
          <Undo2 className="size-5 stroke-[1.5]" />
        </button>

        <button
          type="button"
          onClick={() => void manager?.redo()}
          aria-label={tc("redo")}
          className={itemClass(false)}
        >
          <Redo2 className="size-5 stroke-[1.5]" />
        </button>

        <button
          type="button"
          onClick={onStyle}
          aria-label={t("style")}
          aria-pressed={styleOpen}
          className={itemClass(styleOpen)}
        >
          <Sliders className="size-5 stroke-[1.5]" />
        </button>

        <button
          type="button"
          onClick={onAi}
          aria-label={tAi("button")}
          aria-pressed={aiOpen}
          className={itemClass(aiOpen)}
        >
          <Sparkles className="size-5 stroke-[1.5]" />
        </button>
      </nav>
    </div>
  );
}
