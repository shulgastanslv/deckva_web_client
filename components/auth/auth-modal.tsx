"use client";

import { useEffect, useRef, useState } from "react";
import {
  ResponsiveModal,
  ResponsiveModalDescription,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
} from "@/components/ui/responsive-modal";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { ChevronRightIcon as CaretRight } from "@/components/icons/chevron-right";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";

import { AltchaCaptcha } from "@/components/auth/altcha-captcha";
import { AuthProviderIcon } from "@/components/auth/oauth-icons";
import { controlSize } from "@/components/ui/control";
import Logo from "@/components/logo/logo";
import { AUTH_PROVIDERS_UI } from "@/lib/auth/oauth/catalog";
import type { AuthProviderId } from "@/lib/auth/oauth/types";
import { UrlParam } from "@/lib/keys";
import { cn } from "@/lib/utils";

interface AuthModalProps {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  required?: boolean;
}

function queryParam(name: UrlParam): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}

function callbackUrlFromQuery(): string {
  return queryParam(UrlParam.callbackUrl) || "/studio";
}

function stripAuthParams() {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  let changed = false;
  for (const key of [UrlParam.error, UrlParam.auth] as const) {
    if (!url.searchParams.has(key)) continue;
    url.searchParams.delete(key);
    changed = true;
  }
  if (changed) {
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }
}

const providers = AUTH_PROVIDERS_UI;

export function AuthModal({
  isOpen,
  onOpenChange,
  required = false,
}: AuthModalProps) {
  const t = useTranslations("dialogs.auth");
  const { status } = useSession();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<AuthProviderId | null>(null);
  const [captchaPayload, setCaptchaPayload] = useState<string | null>(null);
  const shownAuthError = useRef(false);

  useEffect(() => {
    if (status === "loading") return;
    const code = queryParam(UrlParam.error);
    if (!code || shownAuthError.current) return;
    shownAuthError.current = true;
    if (status === "authenticated") {
      stripAuthParams();
      onOpenChange?.(false);
      return;
    }
    setErrorMessage(
      code === "Captcha"
        ? t("captchaFailed")
        : code === "AccessDenied"
          ? t("oauthUnconfirmed")
          : t("oauthFailed"),
    );
    onOpenChange?.(true);
    stripAuthParams();
  }, [onOpenChange, status, t]);

  const handleOpenChange = (open: boolean) => {
    if (!open && required) return;
    if (!open) {
      setErrorMessage(null);
      setLoadingId(null);
      setCaptchaPayload(null);
    }
    onOpenChange?.(open);
  };

  const handleSignIn = async (nextAuthId: string, id: AuthProviderId) => {
    if (!captchaPayload) {
      setErrorMessage(t("captchaRequired"));
      return;
    }
    setLoadingId(id);
    setErrorMessage(null);
    const response = await fetch("/api/altcha", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ payload: captchaPayload }),
    });
    if (!response.ok) {
      setCaptchaPayload(null);
      setLoadingId(null);
      setErrorMessage(t("captchaFailed"));
      return;
    }
    void signIn(nextAuthId, {
      callbackUrl: callbackUrlFromQuery(),
    });
  };

  return (
    <ResponsiveModal
      open={Boolean(isOpen)}
      onOpenChange={handleOpenChange}
      showCloseButton={!required}
      contentClassName="gap-0 overflow-hidden border-border/50 p-0 md:max-w-[400px] md:rounded-3xl"
    >
        <div className="px-5 pt-5">
          <div className="mb-4 flex items-start justify-start">
            <Logo width={42} height={42} className="pointer-events-none" />
          </div>
          <ResponsiveModalHeader className="gap-1.5 text-left">
            <ResponsiveModalTitle className="text-base font-semibold tracking-tight">
              {t("title")}
            </ResponsiveModalTitle>
            <ResponsiveModalDescription className="text-[13px] leading-snug">
              {t("description")}
            </ResponsiveModalDescription>
          </ResponsiveModalHeader>
        </div>

        <div className="space-y-2 px-5 pt-4 pb-5">
          {errorMessage ? (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-[13px] text-destructive">
              {errorMessage}
            </p>
          ) : null}

          <AltchaCaptcha onPayload={setCaptchaPayload} />

          {providers.map((provider) => {
            const busy = loadingId === provider.id;
            return (
              <button
                key={provider.id}
                type="button"
                disabled={loadingId !== null || !captchaPayload}
                onClick={() => handleSignIn(provider.nextAuthId, provider.id)}
                className="flex w-full items-center gap-3 rounded-md bg-muted/40 p-1.5 pr-3 text-left text-[13px] font-normal text-foreground transition-colors hover:bg-muted/60 disabled:opacity-50"
              >
                <span
                  className={cn(
                    controlSize,
                    "flex shrink-0 items-center justify-center rounded-md bg-background",
                  )}
                >
                  {busy ? (
                    <Loader2 className="size-5 animate-spin stroke-[1.5]" />
                  ) : (
                    <AuthProviderIcon id={provider.id} />
                  )}
                </span>
                <span className="min-w-0 flex-1">{t(provider.labelKey)}</span>
                <CaretRight className="size-3.5 shrink-0 text-muted-foreground" />
              </button>
            );
          })}
        </div>

        <p className="bg-muted/30 px-5 py-3.5 text-[12px] leading-snug text-muted-foreground">
          {t.rich("agreeLegal", {
            terms: (chunks) => (
              <Link
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline-offset-2 hover:underline"
              >
                {chunks}
              </Link>
            ),
            privacy: (chunks) => (
              <Link
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline-offset-2 hover:underline"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
    </ResponsiveModal>
  );
}
