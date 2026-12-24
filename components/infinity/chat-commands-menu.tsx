"use client";

import { useTranslations } from "next-intl";
import { ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FORMAT_ICONS } from "@/lib/prompt/format-icons";
import { commandMatchesQuery, type ChatCommand } from "@/lib/studio/chat-commands";

export function ChatCommandsMenu({
  open,
  query,
  commands,
  disabled,
  activeCommandId,
  onSelect,
}: {
  open: boolean;
  query: string;
  commands: ChatCommand[];
  disabled: boolean;
  activeCommandId?: string | null;
  onSelect: (command: ChatCommand) => void;
}) {
  const t = useTranslations("infinity.generate.commands");
  const items = commands.filter((command) => commandMatchesQuery(command, query));
  const renderCommand = (command: ChatCommand) => {
    const Icon = FORMAT_ICONS[command.kind];
    return (
      <>
        <Icon className="size-5 shrink-0 stroke-[1.5]" />
        <span className="min-w-0 truncate">{command.title}</span>
        <span className="ml-auto text-xs text-muted-foreground">/{command.slash}</span>
      </>
    );
  };

  if (open && !disabled) {
    return (
      <div
        className="absolute bottom-full left-3.5 z-40 mb-1 max-h-[min(45dvh,22rem)] w-[min(18rem,90%)] overflow-y-auto rounded-md bg-popover p-1 text-popover-foreground shadow-sm dark:border dark:border-border/50"
        role="group"
        aria-label={t("title")}
      >
        {items.length === 0 && (
          <p className="p-3 text-[13px] text-muted-foreground">{t("emptyExplore")}</p>
        )}
        {items.map((command) => (
          <Button
            key={command.id}
            type="button"
            variant="ghost"
            className="w-full justify-start gap-2 font-normal aria-pressed:bg-muted"
            aria-pressed={activeCommandId === command.id}
            onClick={() => onSelect(command)}
          >
            {renderCommand(command)}
          </Button>
        ))}
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" disabled={disabled} className="gap-2 font-normal">
          <ListFilter className="size-5 stroke-[1.5]" />
          {t("title")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" className="w-64">
        {commands.map((command) => (
          <DropdownMenuItem
            key={command.id}
            className={activeCommandId === command.id ? "bg-muted" : undefined}
            onSelect={() => onSelect(command)}
          >
            {renderCommand(command)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
