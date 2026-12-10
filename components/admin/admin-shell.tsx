"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeftIcon as ArrowLeft } from "@/components/icons/arrow-left";
import { BellIcon as Bell } from "@/components/icons/bell";
import { ChartColumnIncreasingIcon as ChartColumnIncreasing } from "@/components/icons/chart-column-increasing";
import { LayoutTemplateIcon as LayoutTemplate } from "@/components/icons/layout-template";
import { MenuIcon as Menu } from "@/components/icons/menu";
import { MessageSquareTextIcon as MessageSquareText } from "@/components/icons/message-square-text";
import { FlagIcon as Flag } from "@/components/icons/flag";
import { NewspaperIcon as Newspaper } from "@/components/icons/newspaper";
import { CircleUserIcon as UserCircle } from "@/components/icons/circle-user";
import { UsersIcon as Users } from "@/components/icons/users";
import { XIcon as X } from "@/components/icons/x";

import Logo from "@/components/logo/logo";
import { controlSize } from "@/components/ui/control";
import { cn } from "@/lib/utils";

export type AdminSection =
  | "analytics"
  | "community"
  | "users"
  | "notify"
  | "news"
  | "reports"
  | "feedback";

const NAV: Array<{
  id: AdminSection;
  label: string;
  icon: typeof LayoutTemplate;
}> = [
  { id: "analytics", label: "Analytics", icon: ChartColumnIncreasing },
  { id: "community", label: "Community", icon: Users },
  { id: "users", label: "Users", icon: UserCircle },
  { id: "notify", label: "Notify", icon: Bell },
  { id: "news", label: "News", icon: Newspaper },
  { id: "reports", label: "Reports", icon: Flag },
  { id: "feedback", label: "Feedback", icon: MessageSquareText },
];

function AdminNav({
  section,
  onSectionChange,
  onNavigate,
}: {
  section: AdminSection;
  onSectionChange: (section: AdminSection) => void;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-0.5 px-2.5">
      {NAV.map(({ id, label, icon: Icon }) => {
        const active = section === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => {
              onSectionChange(id);
              onNavigate?.();
            }}
            className={cn(
              "flex h-10 items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] font-normal transition-colors",
              active
                ? "bg-background text-foreground dark:bg-muted"
                : "text-muted-foreground hover:bg-background/70 hover:text-foreground dark:hover:bg-muted/50",
            )}
          >
            <Icon className="size-5 shrink-0 stroke-[1.5] text-current" />
            {label}
          </button>
        );
      })}
    </nav>
  );
}

export function AdminShell({
  email,
  section,
  onSectionChange,
  children,
}: {
  email: string;
  section: AdminSection;
  onSectionChange: (section: AdminSection) => void;
  children: React.ReactNode;
}) {
  void email;
  const [navOpen, setNavOpen] = useState(false);
  const activeLabel = NAV.find((item) => item.id === section)?.label ?? "Admin";

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen]);

  useEffect(() => {
    setNavOpen(false);
  }, [section]);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-muted/70 text-foreground dark:bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-[220px] shrink-0 flex-col bg-muted/70 pt-3 md:flex dark:bg-background">
        <div className="flex items-center gap-2 px-4 pb-8">
          <Logo width={36} height={36} href="/studio" className="hover:rotate-0" />
        </div>

        <AdminNav section={section} onSectionChange={onSectionChange} />

        <div className="mt-auto px-2.5 pb-3">
          <Link
            href="/studio"
            className="flex h-10 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-normal text-muted-foreground transition-colors hover:bg-background/70 hover:text-foreground dark:hover:bg-muted/50"
          >
            <ArrowLeft className="size-5 shrink-0 stroke-[1.5] text-current" />
            Back to studio
          </Link>
        </div>
      </aside>

      {/* Mobile drawer */}
      {navOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
            onClick={() => setNavOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(18rem,calc(100vw-2.5rem))] flex-col bg-background pt-[max(0.75rem,env(safe-area-inset-top))] shadow-sm">
            <div className="flex items-center justify-between px-3.5 pb-6">
              <Logo width={36} height={36} href="/studio" className="hover:rotate-0" />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setNavOpen(false)}
                className={cn(
                  controlSize,
                  "flex items-center justify-center rounded-md text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                )}
              >
                <X className="size-5 stroke-[1.5]" />
              </button>
            </div>
            <AdminNav
              section={section}
              onSectionChange={onSectionChange}
              onNavigate={() => setNavOpen(false)}
            />
            <div className="mt-auto px-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <Link
                href="/studio"
                className="flex h-10 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-normal text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
              >
                <ArrowLeft className="size-5 shrink-0 stroke-[1.5] text-current" />
                Back to studio
              </Link>
            </div>
          </aside>
        </div>
      ) : null}

      <div className="relative m-0 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background md:m-2 md:ml-0 md:rounded-2xl dark:bg-muted/20">
        <header className="flex shrink-0 items-center gap-2 border-b border-border/40 px-3.5 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:hidden">
          <button
            type="button"
            aria-label="Open admin menu"
            onClick={() => setNavOpen(true)}
            className={cn(
              controlSize,
              "flex items-center justify-center rounded-md text-foreground hover:bg-muted/40",
            )}
          >
            <Menu className="size-5 stroke-[1.5]" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium tracking-tight text-foreground">
              {activeLabel}
            </p>
            <p className="text-[11px] text-muted-foreground">Admin</p>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
