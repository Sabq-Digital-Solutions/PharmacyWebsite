"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { SessionProvider } from "next-auth/react";
import { DirectionProvider } from "@/components/ui/direction";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { StorefrontProvider } from "@/components/shared/storefront-context";
import { getQueryClient } from "@/lib/query-client";

interface AppProvidersProps {
  children: React.ReactNode;
  dir: "rtl" | "ltr";
}

export function AppProviders({ children, dir }: AppProvidersProps) {
  const [queryClient] = React.useState(() => getQueryClient());

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <DirectionProvider dir={dir}>
            <StorefrontProvider>
              <TooltipProvider delayDuration={200}>
                {children}
                <Toaster
                  position={dir === "rtl" ? "bottom-left" : "bottom-right"}
                />
              </TooltipProvider>
            </StorefrontProvider>
          </DirectionProvider>
        </ThemeProvider>
        {process.env.NODE_ENV === "development" ? (
          <ReactQueryDevtools initialIsOpen={false} />
        ) : null}
      </QueryClientProvider>
    </SessionProvider>
  );
}
