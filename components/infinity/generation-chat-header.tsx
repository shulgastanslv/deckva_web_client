"use client";

import type { ChatSessionDto } from "@/actions/chat";
import { stripSelectedObjectHint } from "@/lib/infinity/selected-object";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { MaximizeIcon as Maximize } from "@/components/icons/maximize";
import { MessageSquarePlusIcon as MessageSquarePlus } from "@/components/icons/message-square-plus";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import { PencilIcon as Pencil } from "@/components/icons/pencil";
import { SearchIcon as Search } from "@/components/icons/search";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function GenerationChatHeader({
  chatTitle,
  onNewChat,
  onClose,
  onMaximize,
  maximizeLabel,
  historyOpen,
  onHistoryOpenChange,
  historyQuery,
  onHistoryQueryChange,
  filteredSessions,
  activeSessionId,
  renamingSessionId,
  renameDraft,
  onRenameDraftChange,
  onStartRename,
  onFinishRename,
  onCancelRename,
  onSelectSession,
  onDeleteSession,
  labels,
}: {
  chatTitle: string;
  onNewChat: () => void;
  onClose?: () => void;
  onMaximize?: () => void;
  maximizeLabel?: string;
  historyOpen: boolean;
  onHistoryOpenChange: (open: boolean) => void;
  historyQuery: string;
  onHistoryQueryChange: (value: string) => void;
  filteredSessions: ChatSessionDto[];
  activeSessionId: string | null;
  renamingSessionId: string | null;
  renameDraft: string;
  onRenameDraftChange: (value: string) => void;
  onStartRename: (sessionId: string, currentTitle: string) => void;
  onFinishRename: (sessionId: string, fallbackTitle: string) => void;
  onCancelRename: () => void;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  labels: {
    newChat: string;
    history: string;
    searchChats: string;
    noChats: string;
    title: string;
    chatTitle: string;
    chatActions: string;
    renameChat: string;
    deleteChat: string;
    close: string;
  };
}) {
  return (
    <header className="flex h-11 shrink-0 items-center gap-0.5 px-3.5">
      <h2 className="min-w-0 flex-1 truncate text-[14px] font-normal tracking-tight text-foreground">
        {chatTitle}
      </h2>

      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="rounded-md"
        aria-label={labels.newChat}
        onClick={onNewChat}
      >
        <MessageSquarePlus className="size-5 stroke-[1.5]" />
      </Button>

      <Popover open={historyOpen} onOpenChange={onHistoryOpenChange}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="rounded-md"
            aria-label={labels.history}
            aria-expanded={historyOpen}
          >
            <ChevronDown
              className={cn(
                "size-5 stroke-[1.5] transition-transform",
                historyOpen && "rotate-180",
              )}
            />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          side="bottom"
          sideOffset={8}
          className="w-[min(100vw-2rem,20rem)] rounded-md border-0 p-0 shadow-sm dark:border dark:border-border/50"
        >
          <div className="px-3.5 pt-3.5 pb-2">
            <p className="text-[14px] font-semibold tracking-tight text-foreground">
              {labels.history}
            </p>
          </div>
          <div className="px-3 pb-2">
            <label className="flex h-10 items-center gap-2 rounded-md bg-muted/40 px-3">
              <Search className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
              <input
                type="search"
                value={historyQuery}
                onChange={(e) => onHistoryQueryChange(e.target.value)}
                placeholder={labels.searchChats}
                className="min-w-0 flex-1 bg-transparent text-[13px] font-normal text-foreground outline-none placeholder:text-muted-foreground"
                aria-label={labels.searchChats}
              />
            </label>
          </div>
          <div className="scrollbar-none max-h-[min(18rem,50vh)] overflow-y-auto overscroll-contain p-1.5 pt-0">
            {filteredSessions.length === 0 ? (
              <p className="px-3 py-6 text-center text-[12px] text-muted-foreground">
                {labels.noChats}
              </p>
            ) : (
              filteredSessions.map((session) => {
                const active = session.id === activeSessionId;
                const label =
                  stripSelectedObjectHint(session.title) || labels.title;
                const renaming = renamingSessionId === session.id;

                if (renaming) {
                  return (
                    <div
                      key={session.id}
                      className="flex items-center rounded-md px-2.5 py-1.5"
                    >
                      <input
                        autoFocus
                        value={renameDraft}
                        aria-label={labels.chatTitle}
                        onChange={(e) => onRenameDraftChange(e.target.value)}
                        onBlur={() => onFinishRename(session.id, label)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            (e.target as HTMLInputElement).blur();
                          }
                          if (e.key === "Escape") {
                            onCancelRename();
                          }
                        }}
                        className="h-8 w-full rounded-md bg-muted/40 px-2 text-[13px] font-normal text-foreground outline-none"
                      />
                    </div>
                  );
                }

                return (
                  <div
                    key={session.id}
                    className={cn(
                      "group flex w-full items-center gap-0.5 rounded-md transition-colors",
                      active
                        ? "bg-muted/60 text-foreground"
                        : "text-foreground hover:bg-muted/40",
                    )}
                  >
                    <button
                      type="button"
                      className="min-w-0 flex-1 truncate px-2.5 py-2.5 text-left text-[13px] font-normal"
                      onClick={() => onSelectSession(session.id)}
                    >
                      {label}
                    </button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          aria-label={labels.chatActions}
                          className="mr-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 outline-none transition-opacity hover:bg-muted/50 hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreHorizontal className="size-4 stroke-[1.5]" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        sideOffset={6}
                        className="min-w-40 rounded-md border-0 bg-popover p-1.5 shadow-sm dark:border-0"
                        onCloseAutoFocus={(e) => e.preventDefault()}
                      >
                        <DropdownMenuItem
                          className="cursor-pointer gap-2 rounded-md px-2.5 py-2 text-[13px] font-normal focus:bg-muted/50"
                          onSelect={() => onStartRename(session.id, label)}
                        >
                          <Pencil className="size-5 stroke-[1.5]" />
                          {labels.renameChat}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="cursor-pointer gap-2 rounded-md px-2.5 py-2 text-[13px] font-normal text-destructive focus:bg-muted/50 focus:text-destructive"
                          onSelect={() => onDeleteSession(session.id)}
                        >
                          <Trash className="size-5 stroke-[1.5]" />
                          {labels.deleteChat}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                );
              })
            )}
          </div>
        </PopoverContent>
      </Popover>

      {onMaximize ? (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="rounded-md"
          aria-label={maximizeLabel ?? "Maximize"}
          onClick={onMaximize}
        >
          <Maximize className="size-5 stroke-[1.5]" />
        </Button>
      ) : null}

      {onClose ? (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="rounded-md"
          aria-label={labels.close}
          onClick={onClose}
        >
          <X className="size-5 stroke-[1.5]" />
        </Button>
      ) : null}
    </header>
  );
}