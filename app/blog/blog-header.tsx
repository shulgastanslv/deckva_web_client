"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { AuthModal } from "@/components/auth/auth-modal";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { BookOpenIcon } from "@/components/icons/book-open";
import { HomeIcon } from "@/components/icons/home";
import { LogInIcon } from "@/components/icons/log-in";
import { LogOutIcon } from "@/components/icons/log-out";
import { NewspaperIcon } from "@/components/icons/newspaper";
import { SearchIcon } from "@/components/icons/search";
import Logo from "@/components/logo/logo";
import { controlField } from "@/components/ui/control";
import {
  Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type SearchItem = { slug: string; cover: string; title: string; text: string };
const iconClass = "size-5 stroke-[1.5] text-muted-foreground";

function AccountMenu() {
  const t = useTranslations();
  const { status } = useSession();
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="inline-flex h-10 items-center rounded-md px-1 text-foreground outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/20 data-[state=open]:bg-muted/50"
          >
            <Logo width={36} height={36} href="" className="shrink-0" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" sideOffset={8} className="w-60 p-1.5">
          <DropdownMenuItem asChild className="cursor-pointer gap-2.5">
            <Link href="/">
              <HomeIcon className={iconClass} />
              {t("landing.chrome.home")}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer gap-2.5">
            <Link href="/blog">
              <NewspaperIcon className={iconClass} />
              {t("blog.allPosts")}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer gap-2.5">
            <Link href="/help">
              <BookOpenIcon className={iconClass} />
              {t("docs.docs")}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {status === "authenticated" ? (
            <DropdownMenuItem
              className="cursor-pointer gap-2.5"
              onSelect={() => void signOut({ callbackUrl: window.location.pathname })}
            >
              <LogOutIcon className={iconClass} />
              {t("dialogs.legal.signOutAccount")}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              className="cursor-pointer gap-2.5"
              disabled={status === "loading"}
              onSelect={() => setAuthOpen(true)}
            >
              <LogInIcon className={iconClass} />
              {t("dialogs.legal.signInAccount")}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {authOpen && <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />}
    </>
  );
}

function normalize(text: string) {
  return text.toLowerCase().replaceAll("ё", "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function BlogSearch({ items }: { items: SearchItem[] }) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const words = normalize(query).split(" ");
  const matches = items.filter(({ text }) => {
    const content = normalize(text);
    return words.every((word) => content.includes(word));
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={t("blog.search")}
          className={cn(
            controlField,
            "ml-auto inline-flex size-10 items-center justify-center gap-2 px-0 text-muted-foreground hover:bg-muted/60 sm:h-10 sm:w-64 sm:justify-between sm:px-3.5",
          )}
        >
          <span className="inline-flex items-center gap-2">
            <SearchIcon className={iconClass} />
            <span className="hidden sm:inline">{t("docs.search")}</span>
          </span>
          <kbd className="hidden text-[11px] tracking-wide sm:inline">Ctrl K</kbd>
        </button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="gap-3 p-3 sm:max-w-xl">
        <DialogTitle className="sr-only">{t("blog.search")}</DialogTitle>
        <div className="pr-9">
          <Input
            type="search"
            placeholder={t("blog.search")}
            aria-label={t("blog.search")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <ul className="max-h-[55dvh] overflow-y-auto">
          {matches.map(({ slug, title, cover }) => (
            <li key={slug}>
              <DialogClose asChild>
                <Link
                  href={`/blog/${slug}`}
                  className="flex items-center gap-3 rounded-md p-2 hover:bg-muted/50 focus-visible:bg-muted/50"
                >
                  <Image src={cover} alt="" width={60} height={40} className="shrink-0 rounded-md" />
                  {title}
                </Link>
              </DialogClose>
            </li>
          ))}
          {!matches.length && (
            <li role="status" className="p-4 text-center text-muted-foreground">
              {t("docs.noResults")}
            </li>
          )}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

export function BlogHeader({ items }: { items: SearchItem[] }) {
  return (
    <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-2 px-5 sm:px-8">
        <AccountMenu />
        <BlogSearch items={items} />
        <LocaleSwitcher className="size-10 text-foreground hover:bg-muted/60" />
      </div>
    </header>
  );
}
