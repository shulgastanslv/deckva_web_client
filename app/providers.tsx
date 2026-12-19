"use client";

import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { Provider as ReduxProvider } from "react-redux";
import { Toaster } from "@/components/ui/toaster";
import { installSafePointerCapture } from "@/lib/dom/safe-pointer-capture";
import { getAppStore } from "@/store/app-store";

installSafePointerCapture();

export interface ProvidersProps {
  children: React.ReactNode;
  session?: Session | null;
}

export function Providers({ children, session }: ProvidersProps) {
  const [queryClient] = React.useState(() => new QueryClient());
  const appStore = React.useMemo(() => getAppStore(), []);

  return (
    <SessionProvider session={session}>
      <ReduxProvider store={appStore}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
            {children}
            <Toaster />
          </ThemeProvider>
        </QueryClientProvider>
      </ReduxProvider>
    </SessionProvider>
  );
}
