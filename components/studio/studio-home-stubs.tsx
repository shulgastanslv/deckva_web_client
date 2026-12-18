"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { styleIcon, styleIconTone } from "@/components/studio/studio-prompt-styles-panel";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { localizeStyleText, type StyleTheme } from "@/lib/studio/styles";
import { cn } from "@/lib/utils";

const CARD_SURFACES = [
  "from-muted/80 via-background to-sky-500/10 dark:from-muted/50 dark:to-sky-500/15",
  "from-muted/80 via-background to-violet-500/10 dark:from-muted/50 dark:to-violet-500/15",
  "from-muted/80 via-background to-orange-500/10 dark:from-muted/50 dark:to-orange-500/15",
  "from-muted/80 via-background to-emerald-500/10 dark:from-muted/50 dark:to-emerald-500/15",
  "from-muted/80 via-background to-rose-500/10 dark:from-muted/50 dark:to-rose-500/15",
  "from-muted/80 via-background to-amber-500/10 dark:from-muted/50 dark:to-amber-500/15",
] as const;

type StudioHomeStubsProps = {
  themes: StyleTheme[];
  disabled?: boolean;
  onPickTheme: (theme: StyleTheme) => void;
  localizeStyle: (styleName: string) => string;
};

export function StudioHomeStubs({
  themes,
  disabled,
  onPickTheme,
  localizeStyle,
}: StudioHomeStubsProps) {
  const locale = useLocale();
  const tHome = useTranslations("studio.home");
  const [tab, setTab] = useState<"suggested" | "pinned">("suggested");
  const cards = themes.slice(0, 6);

  return (
    <div className="mt-6 flex w-full min-w-0 flex-col items-center gap-3 sm:mt-8">
      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as "suggested" | "pinned")}
        className="w-full max-w-[52rem] gap-3"
      >
        <div className="flex justify-center">
          <TabsList className="h-9 rounded-md p-1">
            <TabsTrigger value="suggested" className="rounded-md px-3.5">
              {tHome("suggestedStyles")}
            </TabsTrigger>
            <TabsTrigger value="pinned" className="rounded-md px-3.5">
              {tHome("pinned")}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="suggested" className="mt-0">
          <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
            {cards.map((theme, index) => {
              const Icon = styleIcon(theme.style);
              const surface =
                CARD_SURFACES[index % CARD_SURFACES.length] ?? CARD_SURFACES[0];
              return (
                <button
                  key={theme.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onPickTheme(theme)}
                  className={cn(
                    "group flex min-h-[7.5rem] flex-col overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br text-left shadow-none transition-colors",
                    "hover:border-border hover:bg-muted/30 disabled:opacity-50",
                    "dark:border-border/50 dark:hover:bg-muted/40",
                    surface,
                  )}
                >
                  <div className="flex flex-1 items-center justify-center px-3 pt-4">
                    <Icon
                      className={cn(
                        "size-8 stroke-[1.5] opacity-80 transition-transform group-hover:scale-105 sm:size-9",
                        styleIconTone(theme.style),
                      )}
                    />
                  </div>
                  <div className="px-3 pb-3 pt-2">
                    <p className="truncate text-[13px] font-normal text-foreground">
                      {localizeStyle(theme.style)}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                      {localizeStyleText(theme.text, locale)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="pinned" className="mt-0">
          <div className="flex min-h-[7.5rem] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border/60 bg-muted/20 px-4 py-8 dark:border-border/40 dark:bg-muted/25">
            <p className="max-w-sm text-center text-[13px] leading-relaxed text-muted-foreground">
              {tHome("pinnedEmpty")}
            </p>
            <button
              type="button"
              disabled
              title={tHome("comingSoon")}
              aria-label={`${tHome("pinStyle")} — ${tHome("comingSoon")}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-background px-3.5 py-2 text-[13px] font-normal text-muted-foreground opacity-70 dark:bg-muted/30"
            >
              <Plus className="size-4 stroke-[1.5]" />
              {tHome("pinStyle")}
            </button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
