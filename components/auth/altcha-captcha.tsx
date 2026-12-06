"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { useTheme } from "next-themes";
import "altcha";
import "altcha/i18n/en";
import "altcha/i18n/ru";

type Widget = HTMLElement & {
  configure?: (config: Record<string, unknown>) => Promise<void>;
};

export function AltchaCaptcha({
  onPayload,
}: {
  onPayload: (payload: string | null) => void;
}) {
  const locale = useLocale();
  const { resolvedTheme } = useTheme();
  const ref = useRef<Widget>(null);
  const language = locale === "en" ? "en" : "ru";
  const theme = resolvedTheme === "dark" ? "dark" : "light";

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onState = (event: Event) => {
      const detail = (event as CustomEvent<{ state?: string; payload?: string }>).detail;
      onPayload(detail?.state === "verified" && detail.payload ? detail.payload : null);
    };
    el.addEventListener("statechange", onState);
    void el.configure?.({ hideLogo: true, hideFooter: true });
    return () => el.removeEventListener("statechange", onState);
  }, [onPayload]);

  return (
    <altcha-widget
      ref={ref}
      challenge="/api/altcha"
      language={language}
      className="block w-full"
      style={{
        "--altcha-max-width": "100%",
        "--altcha-border-width": "0",
        "--altcha-border-radius": "0.375rem",
        "--altcha-color-base": "var(--muted)",
        "--altcha-color-base-content": "var(--foreground)",
      }}
    />
  );
}
