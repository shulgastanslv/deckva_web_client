"use client";

import { ThemeProvider } from "next-themes";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import * as React from "react";
import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { AccountPrompts } from "@/components/account/account-prompts";
import { Toaster } from "@/components/ui/toaster";
import { installSafePointerCapture } from "@/lib/dom/safe-pointer-capture";
import { queryKeys } from "@/lib/keys";
import { createQueryClient } from "@/lib/query-client";
import { useBusEvent } from "@/store/events";

installSafePointerCapture();

export interface ProvidersProps {
  children: React.ReactNode;
  session?: Session | null;
}

function QueryEventSync() {
  const queryClient = useQueryClient();

  useBusEvent("publicFeed", () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.publicFeed.all });
  });

  useBusEvent("canvasesChanged", () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.canvases.all });
  });

  return null;
}

export function Providers({ children, session }: ProvidersProps) {
  const [queryClient] = React.useState(() => createQueryClient());

  return (
    <SessionProvider session={session}>
      <QueryClientProvider client={queryClient}>
        <QueryEventSync />
        <NuqsAdapter>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
            {children}
            <AccountPrompts />
            <Toaster />
          </ThemeProvider>
        </NuqsAdapter>
      </QueryClientProvider>
    </SessionProvider>
  );
}
