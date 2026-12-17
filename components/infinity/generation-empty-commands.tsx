"use client";

import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { FilmIcon as Film } from "@/components/icons/film";
import { ImagesIcon as Images } from "@/components/icons/images";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import { ChatCommandKind } from "@/lib/studio/chat-types";
import { cn } from "@/lib/utils";

function CommandIcon({ kind }: { kind: ChatCommand["kind"] }) {
  const className = "size-4 shrink-0 stroke-[1.5]";
  if (kind === ChatCommandKind.Image) {
    return <Images className={cn(className, "text-sky-500")} />;
  }
  if (kind === ChatCommandKind.Video) {
    return <Film className={cn(className, "text-purple-500")} />;
  }
  if (kind === ChatCommandKind.SkillCreator) {
    return <Sparkles className={cn(className, "text-amber-500")} />;
  }
  return <Layers className={cn(className, "text-emerald-500")} />;
}

export function GenerationEmptyCommands({
  commands,
  onPick,
  onOpenStyles,
  labels,
}: {
  commands: ChatCommand[];
  onPick: (command: ChatCommand) => void;
  onOpenStyles: () => void;
  labels: {
    tryCommands: string;
    allStyles: string;
  };
}) {
  return (
    <div className="flex w-full max-w-[26rem] flex-col items-center gap-2.5">
      <p className="text-center text-[13px] font-normal text-muted-foreground">
        {labels.tryCommands}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {commands.map((command) => (
          <button
            key={command.id}
            type="button"
            onClick={() => onPick(command)}
            className={cn(
              "inline-flex max-w-full items-center gap-2 rounded-md bg-muted/40 px-3.5 py-2 text-[13px] font-normal leading-none text-foreground shadow-none transition-colors",
              "hover:bg-muted/60",
            )}
          >
            <CommandIcon kind={command.kind} />
            <span className="truncate">{command.title}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onOpenStyles}
        className="mt-0.5 inline-flex items-center gap-2 rounded-md bg-muted/40 px-3.5 py-2 text-[13px] font-normal leading-none text-foreground shadow-none transition-colors hover:bg-muted/60"
      >
        <BookOpen className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
        {labels.allStyles}
      </button>
    </div>
  );
}
