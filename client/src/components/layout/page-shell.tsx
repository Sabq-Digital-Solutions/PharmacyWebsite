import * as React from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { ScrollToTopOnNavigate } from "@/components/layout/scroll-to-top-on-navigate";
import { PharmacyChatbot } from "@/components/shared/pharmacy-chatbot";

interface PageShellProps {
  children: React.ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <ScrollToTopOnNavigate />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      {/* Phones follow the app design: no footer, just room for the bottom bar. */}
      <div className="max-lg:hidden">
        <SiteFooter />
      </div>
      <div aria-hidden className="h-20 lg:hidden" />
      <MobileBottomNav />
      <PharmacyChatbot />
    </div>
  );
}
