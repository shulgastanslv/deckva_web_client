"use client";

import { ArrowUpDownIcon as ArrowUpDown } from "@/components/icons/arrow-up-down";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { HeartIcon as Heart } from "@/components/icons/heart";
import { HomeIcon as Home } from "@/components/icons/home";
import { ImageIcon } from "@/components/icons/image";
import { MaximizeIcon as Maximize2 } from "@/components/icons/maximize";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { SearchIcon as Search } from "@/components/icons/search";
import { UserIcon as User } from "@/components/icons/user";
import { ThreadsIcon } from "@/components/landing/brand-icons";
import { THREADS_AVATAR } from "@/components/landing/threads-content";
import { cn } from "@/lib/utils";

import { Avatar, chromeIcon } from "@/components/landing/threads-bits";

export function StatusBar() {
  return (
    <div className="flex h-11 shrink-0 items-end justify-between bg-white px-5 pb-1.5 pt-4">
      <span className="min-w-[40px] px-1 text-[12px] font-semibold tracking-[-0.02em] text-neutral-950">
        9:41
      </span>
      {/* Intrinsic iOS glyph sizes — not size-5 (that stretches wide viewBoxes). */}
      <div className="mb-px flex items-center gap-[5px] px-1 text-neutral-950">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="none" aria-hidden>
          <rect x="0.5" y="2.5" width="3" height="8" rx="0.8" fill="currentColor" />
          <rect x="4.5" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
          <rect x="8.5" y="0" width="3" height="10.5" rx="0.8" fill="currentColor" />
          <rect x="12.5" y="0" width="3" height="10.5" rx="0.8" fill="currentColor" opacity="0.35" />
        </svg>
        <svg width="15" height="11" viewBox="0 0 15 11" fill="none" aria-hidden>
          <path
            d="M7.5 3.2c1.7 0 3.2.7 4.3 1.7l1.1-1.2A7.4 7.4 0 0 0 7.5 1.4 7.4 7.4 0 0 0 2.1 3.7l1.1 1.2A5.9 5.9 0 0 1 7.5 3.2Z"
            fill="currentColor"
          />
          <path
            d="M7.5 6.1c.9 0 1.7.4 2.3 1l1.1-1.2A4.6 4.6 0 0 0 7.5 4.6 4.6 4.6 0 0 0 4.1 5.9l1.1 1.2a3.1 3.1 0 0 1 2.3-1Z"
            fill="currentColor"
          />
          <circle cx="7.5" cy="9.4" r="1.2" fill="currentColor" />
        </svg>
        <div className="relative ml-px flex h-[11px] w-[22px] items-center rounded-[2.5px] border border-neutral-950/90 p-px">
          <div className="h-full w-[70%] rounded-[1px] bg-neutral-950" />
          <div className="absolute -right-[2.5px] top-1/2 h-[4px] w-[1.5px] -translate-y-1/2 rounded-r-[1px] bg-neutral-950/90" />
        </div>
      </div>
    </div>
  );
}

export function ThreadsHeader() {
  return (
    <header className="relative isolate z-10 flex h-11 shrink-0 items-center justify-center bg-white px-4">
      <ChevronLeft
        className={cn(
          chromeIcon,
          "absolute left-4 top-1/2 -translate-y-1/2 text-neutral-950",
        )}
      />
      <ThreadsIcon
        className="size-[18px] shrink-0 text-neutral-950 opacity-90"
        aria-label="Threads"
      />
      <div
        className="absolute right-4 top-1/2 flex size-5 -translate-y-1/2 flex-col items-center justify-center gap-[5px]"
        aria-label="Menu"
      >
        <span className="h-[1.5px] w-[14px] rounded-full bg-neutral-950" />
        <span className="h-[1.5px] w-[14px] rounded-full bg-neutral-950" />
      </div>
    </header>
  );
}

export function ThreadsFilterBar() {
  return (
    <div className="flex shrink-0 items-center px-4 py-2.5 text-[12px]">
      <button
        type="button"
        className="inline-flex items-center gap-1 font-semibold text-neutral-950"
      >
        <ArrowUpDown className="size-3.5 shrink-0 opacity-90" />
        Top
        <ChevronDown className="size-3.5 shrink-0 text-neutral-500" />
      </button>
      <button
        type="button"
        className="ml-auto inline-flex items-center gap-0.5 text-neutral-400"
      >
        View activity
        <ChevronRight className="size-3.5 shrink-0" />
      </button>
    </div>
  );
}

export function ThreadsReplyBar({ author }: { author: string }) {
  return (
    <div className="shrink-0 bg-white px-4 pb-1.5 pt-2">
      <div className="flex items-center gap-2 rounded-md bg-neutral-100 px-3 py-2">
        <Avatar name="you" src={THREADS_AVATAR} size="md" />
        <span className="min-w-0 flex-1 truncate text-[12px] text-neutral-400">
          Reply to {author}...
        </span>
        <ImageIcon className={cn(chromeIcon, "text-neutral-500")} />
        <span className="text-[10px] font-bold tracking-wide text-neutral-500">
          GIF
        </span>
        <Maximize2 className={cn(chromeIcon, "text-neutral-500")} />
      </div>
    </div>
  );
}

/** Tab bar — Home · Search · Create · Activity · Profile */
export function ThreadsTabBar() {
  return (
    <nav className="grid h-14 shrink-0 grid-cols-5 items-center justify-items-center bg-white px-4 pb-3 pt-1.5">
      <Home className={cn(chromeIcon, "text-neutral-950")} />
      <Search className={cn(chromeIcon, "text-neutral-950")} />
      <div className="flex size-8 items-center justify-center rounded-full bg-neutral-100">
        <Plus className={cn(chromeIcon, "text-neutral-800")} />
      </div>
      <Heart className={cn(chromeIcon, "text-neutral-950")} />
      <User className={cn(chromeIcon, "text-neutral-950")} />
    </nav>
  );
}
