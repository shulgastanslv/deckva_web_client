"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Command } from "cmdk";

import Logo from "@/components/logo/logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { controlField } from "@/components/ui/control";
import { adminFetch } from "@/lib/admin/client";
import { cn } from "@/lib/utils";
import type { AdminMe } from "@/components/admin/admin-ui";
import { ArrowLeftIcon } from "@/components/icons/arrow-left";
import { BookOpenIcon } from "@/components/icons/book-open";
import { LayoutDashboardIcon } from "@/components/icons/layout-dashboard";
import { LogOutIcon } from "@/components/icons/log-out";
import { UsersIcon } from "@/components/icons/users";
import { LayersIcon } from "@/components/icons/layers";
import { ImagesIcon } from "@/components/icons/images";
import { FolderIcon } from "@/components/icons/folder";
import { PlugIcon } from "@/components/icons/plug";
import { PaletteIcon } from "@/components/icons/palette";
import { SparklesIcon } from "@/components/icons/sparkles";
import { WandIcon } from "@/components/icons/wand";
import { ListTodoIcon } from "@/components/icons/list-todo";
import { FlagIcon } from "@/components/icons/flag";
import { ChartBarIncreasingIcon } from "@/components/icons/chart-bar-increasing";
import { SettingsIcon } from "@/components/icons/settings";
import { ScrollTextIcon } from "@/components/icons/scroll-text";
import { SearchIcon } from "@/components/icons/search";
import { MenuIcon } from "@/components/icons/menu";
import { MessageCircleIcon } from "@/components/icons/message-circle";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboardIcon, perm: "dashboard.read" },
  { href: "/admin/users", label: "Users", icon: UsersIcon, perm: "users.read" },
  { href: "/admin/canvases", label: "Canvases", icon: LayersIcon, perm: "canvases.read" },
  { href: "/admin/chats", label: "Chats", icon: MessageCircleIcon, perm: "canvases.read" },
  { href: "/admin/gallery", label: "Gallery", icon: ImagesIcon, perm: "gallery.read" },
  { href: "/admin/library", label: "Library fill", icon: ImagesIcon, perm: "gallery.moderate" },
  { href: "/admin/assets", label: "Assets", icon: FolderIcon, perm: "assets.read" },
  { href: "/admin/connectors", label: "Connectors", icon: PlugIcon, perm: "connectors.read" },
  { href: "/admin/brand-kits", label: "Brand kits", icon: PaletteIcon, perm: "brand.read" },
  { href: "/admin/skills", label: "Skills", icon: SparklesIcon, perm: "brand.read" },
  { href: "/admin/styles", label: "Style chips", icon: WandIcon, perm: "styles.read" },
  { href: "/admin/jobs", label: "Jobs", icon: ListTodoIcon, perm: "jobs.read" },
  { href: "/admin/reports", label: "Reports", icon: FlagIcon, perm: "reports.read" },
  { href: "/admin/feedback", label: "Feedback", icon: MessageCircleIcon, perm: "reports.read" },
  { href: "/admin/analytics", label: "Analytics", icon: ChartBarIncreasingIcon, perm: "analytics.read" },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon, perm: "settings.read" },
  { href: "/admin/audit", label: "Audit", icon: ScrollTextIcon, perm: "audit.read" },
];

export function AdminShell({
  me,
  children,
}: {
  me: AdminMe["actor"];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [palette, setPalette] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [hits, setHits] = React.useState<{ href: string; label: string; kind: string }[]>([]);
  const items = NAV.filter((item) => me.permissions.includes(item.perm));

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPalette((value) => !value);
      }
      if (event.key === "Escape") setPalette(false);
      if (event.key === "/" && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
        event.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    if (!palette || query.trim().length < 2) {
      setHits([]);
      return;
    }
    const handle = window.setTimeout(() => {
      void adminFetch<{ items: typeof hits }>(`search?q=${encodeURIComponent(query)}`)
        .then((data) => setHits(data.items))
        .catch(() => setHits([]));
    }, 180);
    return () => window.clearTimeout(handle);
  }, [palette, query]);

  return (
    <div className="flex min-h-dvh bg-background text-foreground">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-60 bg-muted/20 p-3 md:static md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        <div className="mb-3 flex items-center px-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Admin menu"
                className="inline-flex h-10 items-center rounded-md px-1 text-foreground outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/20 data-[state=open]:bg-muted/50"
              >
                <Logo width={36} height={36} href="" className="shrink-0" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-[220px] w-auto p-1.5">
              <DropdownMenuItem className="gap-2.5 px-2.5" onSelect={() => router.push("/studio")}>
                <ArrowLeftIcon className="size-5 stroke-[1.5] text-muted-foreground" />
                Back to studio
              </DropdownMenuItem>
              <DropdownMenuItem
                className="gap-2.5 px-2.5"
                onSelect={() => {
                  void signOut({ callbackUrl: "/" });
                }}
              >
                <LogOutIcon className="size-5 stroke-[1.5] text-muted-foreground" />
                Sign Out
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2.5 px-2.5" onSelect={() => router.push("/help")}>
                <BookOpenIcon className="size-5 stroke-[1.5] text-muted-foreground" />
                Docs
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <nav className="flex flex-col gap-0.5" aria-label="Admin">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-md px-2.5 py-2 text-[13px] hover:bg-muted/50",
                  active ? "bg-muted/60 text-foreground" : "text-muted-foreground",
                )}
              >
                <Icon className="size-5 stroke-[1.5]" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 bg-background/85 backdrop-blur-xl">
          <div className="flex h-14 items-center gap-2 px-3 sm:px-5">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="md:hidden"
              aria-label="Open navigation"
              onClick={() => setOpen((value) => !value)}
            >
              <MenuIcon className="size-5 stroke-[1.5]" />
            </Button>
            <button
              type="button"
              onClick={() => setPalette(true)}
              aria-label="Search admin"
              className={cn(
                controlField,
                "ml-auto hidden min-w-[16rem] flex-1 items-center justify-between text-muted-foreground sm:min-w-[22rem] md:inline-flex md:max-w-xl",
              )}
            >
              <span className="inline-flex items-center gap-2">
                <SearchIcon className="size-5 stroke-[1.5]" />
                Search
              </span>
              <kbd className="text-[11px] tracking-wide">Ctrl K</kbd>
            </button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="ml-auto md:hidden"
              aria-label="Search admin"
              onClick={() => setPalette(true)}
            >
              <SearchIcon className="size-5 stroke-[1.5]" />
            </Button>
          </div>
        </header>
        <main className="min-w-0 flex-1 px-3 pb-8 md:px-5">{children}</main>
      </div>
      {palette ? (
        <div className="fixed inset-0 z-50 bg-background/60 p-4 backdrop-blur-sm">
          <button
            type="button"
            className="absolute inset-0"
            aria-label="Close search"
            onClick={() => setPalette(false)}
          />
          <div className="relative mx-auto mt-[12vh] w-full max-w-lg overflow-hidden rounded-2xl bg-popover p-2 text-popover-foreground shadow-sm dark:border dark:border-border/50">
            <Command className="bg-transparent">
              <div className="flex items-center gap-2 px-2">
                <SearchIcon className="size-5 stroke-[1.5] text-muted-foreground" />
                <Input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search users, canvases, works…"
                  aria-label="Command palette"
                  className="border-none bg-transparent shadow-none"
                />
              </div>
              <Command.List className="max-h-80 overflow-auto p-1">
                {items
                  .filter((item) => item.label.toLowerCase().includes(query.toLowerCase()))
                  .map((item) => (
                    <Command.Item
                      key={item.href}
                      className="cursor-pointer rounded-md px-3 py-2.5 text-[13px] data-[selected=true]:bg-muted/50"
                      onSelect={() => {
                        setPalette(false);
                        router.push(item.href);
                      }}
                    >
                      {item.label}
                    </Command.Item>
                  ))}
                {hits.map((hit) => (
                  <Command.Item
                    key={`${hit.kind}-${hit.href}`}
                    className="cursor-pointer rounded-md px-3 py-2.5 text-[13px] data-[selected=true]:bg-muted/50"
                    onSelect={() => {
                      setPalette(false);
                      router.push(hit.href);
                    }}
                  >
                    {hit.kind}: {hit.label}
                  </Command.Item>
                ))}
              </Command.List>
            </Command>
          </div>
        </div>
      ) : null}
    </div>
  );
}
