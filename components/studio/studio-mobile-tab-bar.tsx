"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { ComponentType } from "react";

import { createEmptyCanvas } from "@/actions/canvas";
import { HomeIcon as Home } from "@/components/icons/home";
import { ImagesIcon as Images } from "@/components/icons/images";
import { LayoutDashboardIcon as LayoutDashboard } from "@/components/icons/layout-dashboard";
import { MessagesIcon as Messages } from "@/components/icons/messages";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import { PlugIcon as Plug } from "@/components/icons/plug";
import { SquarePlusIcon as SquarePlus } from "@/components/icons/square-plus";
import { SwatchBookIcon as SwatchBook } from "@/components/icons/swatch-book";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { CreateCanvasNameDialog } from "@/components/studio/create-canvas-name-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { studioEditorPath } from "@/lib/keys";
import { cn } from "@/lib/utils";

type TabIcon = ComponentType<{ className?: string }>;

type TabItem = {
  href: string;
  label: string;
  icon: TabIcon;
  active: boolean;
};

/**
 * Floating Apple Liquid Glass page toolbar — phone only (`md:hidden`).
 * Sits as a sibling of the scroll region so backdrop-filter can sample content.
 */
export function StudioMobileTabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const tn = useTranslations("studio.nav");
  const tChrome = useTranslations("studio.homeChrome");
  const tErrors = useTranslations("errors");
  const [nameOpen, setNameOpen] = useState(false);
  const [creatingBlank, setCreatingBlank] = useState(false);

  const homeActive = pathname === "/studio" || pathname === "/studio/";
  const chatsActive =
    pathname === "/studio/chats" || pathname.startsWith("/studio/chats/");
  const brandActive =
    pathname === "/studio/brand-kit" ||
    pathname.startsWith("/studio/brand-kit/");
  const assetsActive =
    pathname === "/studio/assets" || pathname.startsWith("/studio/assets/");
  const worksActive =
    pathname === "/studio/works" || pathname.startsWith("/studio/works/");
  const connectorsActive =
    pathname === "/studio/connections" ||
    pathname.startsWith("/studio/connections/");
  const trashActive =
    pathname === "/studio/trash" || pathname.startsWith("/studio/trash/");
  const moreActive = connectorsActive || trashActive || worksActive;

  const tabs: TabItem[] = [
    { href: "/studio", label: tn("home"), icon: Home, active: homeActive },
    {
      href: "/studio/chats",
      label: tChrome("chats"),
      icon: Messages,
      active: chatsActive,
    },
    {
      href: "/studio/brand-kit",
      label: tn("brand"),
      icon: SwatchBook,
      active: brandActive,
    },
    {
      href: "/studio/assets",
      label: tn("assets"),
      icon: Images,
      active: assetsActive,
    },
  ];

  const onConfirmBlank = async (title: string) => {
    if (creatingBlank) return;
    setCreatingBlank(true);
    try {
      const result = await createEmptyCanvas({
        title,
        isPublic: false,
      });
      if (!result.success) {
        toast.error(tErrors("createCanvas"));
        return;
      }
      setNameOpen(false);
      router.push(studioEditorPath(result.id));
    } catch {
      toast.error(tErrors("createCanvas"));
    } finally {
      setCreatingBlank(false);
    }
  };

  return (
    <>
      <nav
        aria-label={tn("studio")}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
      >
        <div
          className={cn(
            "pointer-events-auto mx-auto flex w-full max-w-md items-center justify-between gap-1 rounded-full px-2.5 py-2",
            "border border-black/10 bg-white/45 shadow-[0_8px_28px_rgba(0,0,0,0.12)]",
            "backdrop-blur-[22px] backdrop-saturate-[1.35]",
            "dark:border-white/[0.08] dark:bg-black/45 dark:shadow-[0_10px_32px_rgba(0,0,0,0.55)]",
          )}
        >
          {tabs.map((tab) => (
            <TabLink key={tab.href} {...tab} />
          ))}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={tChrome("moreTools")}
                aria-current={moreActive ? "page" : undefined}
                className={tabClass(moreActive)}
              >
                <MoreHorizontal className="size-6 stroke-[1.5]" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side="top"
              align="end"
              sideOffset={10}
              className="min-w-44 rounded-2xl p-1.5"
            >
              <DropdownMenuItem
                className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal"
                disabled={creatingBlank}
                onSelect={() => setNameOpen(true)}
              >
                <SquarePlus className="size-5 stroke-[1.5]" />
                {creatingBlank ? tChrome("creatingBlank") : tChrome("addBlank")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="cursor-pointer rounded-md p-0">
                <Link
                  href="/studio/works"
                  className="flex items-center gap-2.5 px-2.5 py-2.5 text-[13px] font-normal"
                >
                  <LayoutDashboard className="size-5 stroke-[1.5]" />
                  {tn("works")}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer rounded-md p-0">
                <Link
                  href="/studio/connections"
                  className="flex items-center gap-2.5 px-2.5 py-2.5 text-[13px] font-normal"
                >
                  <Plug className="size-5 stroke-[1.5]" />
                  {tn("connectors")}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer rounded-md p-0">
                <Link
                  href="/studio/trash"
                  className="flex items-center gap-2.5 px-2.5 py-2.5 text-[13px] font-normal"
                >
                  <Trash className="size-5 stroke-[1.5]" />
                  {tn("trash")}
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>

      <CreateCanvasNameDialog
        open={nameOpen}
        onOpenChange={setNameOpen}
        busy={creatingBlank}
        onConfirm={onConfirmBlank}
      />
    </>
  );
}

function TabLink({ href, label, icon: Icon, active }: TabItem) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={tabClass(active)}
    >
      <Icon className="size-6 stroke-[1.5]" />
    </Link>
  );
}

function tabClass(active: boolean) {
  return cn(
    "flex size-12 shrink-0 items-center justify-center rounded-full transition-colors",
    active
      ? "bg-foreground/10 text-foreground"
      : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
  );
}
