"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { adminFetch } from "@/lib/admin/client";

export function ImpersonationBanner() {
  const [label, setLabel] = React.useState<string | null>(null);

  React.useEffect(() => {
    void fetch("/api/admin/impersonate/status")
      .then((response) => response.json())
      .then((data: { active?: boolean; target?: { email?: string; name?: string | null } }) => {
        if (data.active) {
          setLabel(data.target?.name || data.target?.email || "user");
        }
      })
      .catch(() => undefined);
  }, []);

  if (!label) return null;

  return (
    <div className="flex items-center justify-between gap-3 bg-foreground px-3 py-2 text-[13px] text-background">
      <p>Impersonating {label}. Actions run as this user and are audited.</p>
      <Button
        variant="secondary"
        onClick={() =>
          void adminFetch<{ redirect?: string }>("impersonate/stop", {
            method: "POST",
            body: "{}",
          }).then((data) => {
            window.location.href = data.redirect || "/admin/users";
          })
        }
      >
        Stop
      </Button>
    </div>
  );
}
