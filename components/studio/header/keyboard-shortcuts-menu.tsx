"use client";

import { KeyboardIcon as Keyboard } from "@/components/icons/keyboard";
import { useTranslations } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { controlSize } from "@/components/ui/control";
import { modKeyLabel, shiftKeyLabel } from "@/lib/keyboard/platform";
import { cn } from "@/lib/utils";

const Kbd = ({ children }: { children: React.ReactNode }) => (
  <kbd className="ml-1 inline-flex h-5 items-center justify-center rounded-[4px] border border-border/50 bg-muted/40 px-1.5 text-[11px] font-medium text-muted-foreground first:ml-0">
    {children}
  </kbd>
);

const ShortcutItem = ({ label, keys }: { label: string; keys: React.ReactNode[] }) => (
  <DropdownMenuItem className="flex cursor-default items-center justify-between rounded-md px-3 py-2 text-[13px] font-normal text-foreground focus:bg-muted/50">
    <span>{label}</span>
    <div className="flex items-center gap-1">
      {keys.map((key, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <Kbd key={i}>{key}</Kbd>
      ))}
    </div>
  </DropdownMenuItem>
);

export function KeyboardShortcutsMenu() {
  const t = useTranslations("studio.shortcuts");
  const tc = useTranslations("common");
  const mod = modKeyLabel();
  const shift = shiftKeyLabel();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            controlSize,
            "flex items-center justify-center rounded-md border-none text-muted-foreground shadow-none outline-none transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/20",
          )}
          title={t("keyboard")}
        >
          <Keyboard className="size-5" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-[300px] rounded-2xl p-2">
        <DropdownMenuLabel className="px-3 py-2 text-[15px] font-semibold text-foreground">
          {t("title")}
        </DropdownMenuLabel>

        <div className="mt-2">
          <div className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t("canvas")}
          </div>
          <DropdownMenuGroup>
            <ShortcutItem label={t("zoomIn")} keys={[mod, "+"]} />
            <ShortcutItem label={t("zoomOut")} keys={[mod, "−"]} />
            <ShortcutItem label={t("zoomReset")} keys={[mod, "0"]} />
            <ShortcutItem label={t("pan")} keys={["space"]} />
            <ShortcutItem label={t("nudge")} keys={["↑", "↓", "←", "→"]} />
            <ShortcutItem label={t("nudgeLarge")} keys={[shift, "↑"]} />
            <ShortcutItem label={t("slideNext")} keys={[mod, "←", "→"]} />
            <ShortcutItem label={t("deselect")} keys={["esc"]} />
            <ShortcutItem label={t("hideChrome")} keys={["\\"]} />
          </DropdownMenuGroup>
        </div>

        <div className="mt-4">
          <div className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t("editing")}
          </div>
          <DropdownMenuGroup>
            <ShortcutItem label={tc("undo")} keys={[mod, "Z"]} />
            <ShortcutItem label={tc("redo")} keys={[mod, shift, "Z"]} />
            <ShortcutItem label={tc("copy")} keys={[mod, "C"]} />
            <ShortcutItem label={tc("cut")} keys={[mod, "X"]} />
            <ShortcutItem label={tc("paste")} keys={[mod, "V"]} />
            <ShortcutItem label={tc("duplicate")} keys={[mod, "D"]} />
            <ShortcutItem label={tc("delete")} keys={["delete"]} />
          </DropdownMenuGroup>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
