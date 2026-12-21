"use client";

import { useTranslations } from "next-intl";

import { KeyboardIcon as Keyboard } from "@/components/icons/keyboard";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  INFINITY_SHORTCUT_GROUPS,
  shortcutsByGroup,
  type InfinityShortcut,
} from "@/lib/infinity/shortcuts";
import { modKeyLabel, shiftKeyLabel } from "@/lib/keyboard/platform";
import { cn } from "@/lib/utils";

const Kbd = ({ children }: { children: React.ReactNode }) => (
  <kbd className="ml-1 inline-flex h-5 items-center justify-center rounded-[4px] border border-border/50 bg-muted/40 px-1.5 text-[11px] font-medium text-muted-foreground first:ml-0">
    {children}
  </kbd>
);

function tokenLabel(
  token: InfinityShortcut["keys"][number],
  mod: string,
  shift: string,
  t: (key: string) => string,
) {
  if (token === "mod") return mod;
  if (token === "shift") return shift;
  if (token === "space") return t("keySpace");
  if (token === "middle") return t("keyMiddle");
  return token;
}

export function InfinityKeyboardShortcutsMenu({
  className,
  triggerClassName,
  side = "bottom",
}: {
  className?: string;
  triggerClassName?: string;
  side?: "top" | "bottom" | "left" | "right";
}) {
  const t = useTranslations("infinity.shortcuts");
  const mod = modKeyLabel();
  const shift = shiftKeyLabel();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center justify-center rounded-md border-none text-muted-foreground shadow-none outline-none transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/20",
            triggerClassName,
          )}
          title={t("keyboard")}
          aria-label={t("keyboard")}
        >
          <Keyboard className="size-5 shrink-0 stroke-[1.5]" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        side={side}
        sideOffset={8}
        className={cn("w-[300px] rounded-2xl p-2", className)}
      >
        <DropdownMenuLabel className="px-3 py-2 text-[15px] font-semibold text-foreground">
          {t("title")}
        </DropdownMenuLabel>

        {INFINITY_SHORTCUT_GROUPS.map((group) => (
          <div key={group} className="mt-2 first:mt-0">
            <div className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {t(group)}
            </div>
            <DropdownMenuGroup>
              {shortcutsByGroup(group).map((item) => (
                <DropdownMenuItem
                  key={item.id}
                  className="flex cursor-default items-center justify-between rounded-md px-3 py-2 text-[13px] font-normal text-foreground focus:bg-muted/50"
                >
                  <span>{t(item.id)}</span>
                  <div className="flex items-center gap-1">
                    {item.keys.map((token, i) => (
                      <Kbd key={`${item.id}-${i}`}>
                        {tokenLabel(token, mod, shift, t)}
                      </Kbd>
                    ))}
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
