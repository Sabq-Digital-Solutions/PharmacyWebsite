"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Parts shared by the record detail pages (Figma "… Details" screens). */

export type Tone = "success" | "warning" | "info" | "destructive" | "outline";

export function RecordPage({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto flex w-full max-w-350 flex-col gap-4", className)} {...props} />;
}

/** Header card: way back, title with badges, a line about the record, actions, then the tabs. */
export function RecordHeader({
  back,
  title,
  badges,
  subtitle,
  leading,
  actions,
  children,
}: {
  back: { href: string; label: string };
  title: React.ReactNode;
  badges?: React.ReactNode;
  subtitle?: React.ReactNode;
  leading?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const isAr = useLocale() === "ar";
  return (
    <Card className="gap-3 rounded-xl border border-border bg-card p-4 lg:p-5">
      <Button asChild variant="outline" size="xs" className="self-start">
        <Link href={back.href} aria-label={back.label}>
          <ArrowRight className={isAr ? "" : "rotate-180"} />
          {isAr ? "رجوع" : "Back"}
        </Link>
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {leading}
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-primary lg:text-xl">{title}</h1>
              {badges}
            </div>
            {subtitle ? <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">{subtitle}</div> : null}
          </div>
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </Card>
  );
}

export function RecordTabs({ tabs }: { tabs: { id: string; label: string }[] }) {
  return (
    <TabsList className="flex h-auto w-full flex-wrap justify-start gap-2 rounded-none border-t border-border bg-transparent p-0 pt-3 group-data-horizontal/tabs:h-auto">
      {tabs.map((tab) => (
        <TabsTrigger
          key={tab.id}
          value={tab.id}
          className="h-9 flex-none rounded-lg border border-border bg-card px-3 text-xs font-semibold data-active:border-primary data-active:bg-primary data-active:text-primary-foreground dark:data-active:border-primary dark:data-active:bg-primary dark:data-active:text-primary-foreground"
        >
          {tab.label}
        </TabsTrigger>
      ))}
    </TabsList>
  );
}

export function Panel({
  title,
  aside,
  className,
  children,
}: {
  title: string;
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className={cn("gap-3 rounded-xl border border-border bg-card p-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
        <h2 className="text-sm font-bold text-primary">{title}</h2>
        {aside}
      </div>
      {children}
    </Card>
  );
}

export function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-end font-medium text-foreground">{children}</span>
    </div>
  );
}

const TONE_TEXT: Record<Tone | "primary", string> = {
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  info: "text-info",
  destructive: "text-destructive",
  outline: "text-foreground",
};

export function KpiCards({
  items,
  className,
}: {
  items: { label: string; value: React.ReactNode; tone?: Tone | "primary"; hint?: React.ReactNode }[];
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6", className)}>
      {items.map((item) => (
        <Card key={item.label} className="gap-1.5 rounded-xl border border-border bg-card p-3">
          <span className="text-xs text-muted-foreground">{item.label}</span>
          <span className={cn("text-lg font-bold", TONE_TEXT[item.tone ?? "outline"])}>{item.value}</span>
          {item.hint ? <span className="text-xs text-muted-foreground">{item.hint}</span> : null}
        </Card>
      ))}
    </div>
  );
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <Card className="items-center rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
      {children}
    </Card>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  destructive,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const isAr = useLocale() === "ar";
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>{isAr ? "رجوع" : "Back"}</Button>
          <Button
            variant={destructive ? "destructive" : "default"}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
