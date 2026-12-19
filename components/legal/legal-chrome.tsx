"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { AuthModal } from "@/components/auth/auth-modal";
import { ArrowLeftIcon as ArrowLeft } from "@/components/icons/arrow-left";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { LogInIcon as LogIn } from "@/components/icons/log-in";
import { LogOutIcon as LogOut } from "@/components/icons/log-out";
import Logo from "@/components/logo/logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function LegalChrome() {
  const t = useTranslations("dialogs.legal");
  const tc = useTranslations("common");
  const router = useRouter();
  const { status } = useSession();
  const [authOpen, setAuthOpen] = useState(false);
  const signedIn = status === "authenticated";

  function goBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-40 bg-[var(--wash-2)]/80 backdrop-blur-xl dark:bg-background/80">
      <div className="mx-auto flex h-16 max-w-[720px] items-center px-5 sm:px-8">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={t("menu")}
            >
              <Logo width={36} height={36} href="" className="shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-[220px] w-auto p-1.5">
            <DropdownMenuItem className="gap-2.5 px-2.5" onSelect={goBack}>
              <ArrowLeft className="size-5 stroke-[1.5] text-muted-foreground" />
              {tc("back")}
            </DropdownMenuItem>
            {signedIn ? (
              <DropdownMenuItem
                className="gap-2.5 px-2.5"
                onSelect={() => {
                  void signOut({ callbackUrl: window.location.pathname });
                }}
              >
                <LogOut className="size-5 stroke-[1.5] text-muted-foreground" />
                {t("signOutAccount")}
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem
                className="gap-2.5 px-2.5"
                onSelect={() => setAuthOpen(true)}
              >
                <LogIn className="size-5 stroke-[1.5] text-muted-foreground" />
                {t("signInAccount")}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
    </header>
  );
}
