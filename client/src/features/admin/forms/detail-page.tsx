"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** A record's details as a full page: a way back, then one card with title, body and actions. */
export function DetailPage({ back, children }: { back: { href: string; label: string }; children: React.ReactNode }) {
  const isAr = useLocale() === "ar";
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <Button asChild variant="ghost" size="sm" className="self-start">
        <Link href={back.href}>
          <ArrowRight className={isAr ? "" : "rotate-180"} />
          {back.label}
        </Link>
      </Button>
      <Card className="gap-5 rounded-xl border border-border bg-card p-5 lg:p-6">{children}</Card>
    </div>
  );
}

export function DetailHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-1.5", className)} {...props} />;
}

export function DetailTitle({ className, ...props }: React.ComponentProps<"h1">) {
  return <h1 {...props} className={cn("text-xl font-bold text-primary lg:text-2xl", className)} />;
}

export function DetailDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

export function DetailFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4", className)} {...props} />
  );
}
