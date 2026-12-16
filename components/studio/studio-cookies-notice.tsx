"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import {
  CookieBanner,
  getCookieConsent,
  type CookieCategory,
  type CookieConsent,
} from "@/components/legal/cookie-banner";
import {
  hasAcceptedCookies,
  markCookiesAccepted,
} from "@/lib/studio/cookie-ack";

const STORAGE_KEY = "deckva.cookie-consent";

function seedConsentFromLegacyAck() {
  if (typeof window === "undefined") return;
  if (getCookieConsent(STORAGE_KEY)) return;
  if (!hasAcceptedCookies()) return;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        choices: { necessary: true, preferences: true },
        savedAt: Date.now(),
      }),
    );
  } catch {
    // ignore quota / private mode
  }
}

/** One-shot cookie notice after sign-in — never reopens once accepted. */
export function StudioCookiesNotice() {
  const { status } = useSession();
  const t = useTranslations("common");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    seedConsentFromLegacyAck();
    setReady(true);
  }, []);

  const categories = useMemo<CookieCategory[]>(
    () => [
      {
        id: "necessary",
        label: t("cookiesNecessaryLabel"),
        description: t("cookiesNecessaryHint"),
        required: true,
      },
      {
        id: "preferences",
        label: t("cookiesPreferencesLabel"),
        description: t("cookiesAcceptedHint"),
      },
    ],
    [t],
  );

  if (status !== "authenticated" || !ready) return null;

  // Already acknowledged — do not mount the banner at all.
  if (hasAcceptedCookies() || getCookieConsent(STORAGE_KEY)) return null;

  const onConsentChange = (_consent: CookieConsent, reason: "load" | "save") => {
    if (reason !== "save") return;
    markCookiesAccepted();
  };

  return (
    <CookieBanner
      storageKey={STORAGE_KEY}
      categories={categories}
      message={
        <>
          {t("cookiesAccepted")}. {t("cookiesAcceptedHint")}
        </>
      }
      policyHref="/privacy"
      position="bottom-right"
      showReopen={false}
      onConsentChange={onConsentChange}
    />
  );
}
