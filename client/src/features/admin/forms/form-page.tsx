"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Asks before unsaved changes are lost by following a link or closing the tab. */
function useLeaveGuard(dirty: boolean) {
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const anchor = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target === "_blank") return;
      const url = new URL(anchor.href);
      if (url.origin !== window.location.origin) return;
      // Next's Link leaves a prevented click alone, so nothing navigates until confirmed.
      event.preventDefault();
      setPendingHref(`${url.pathname}${url.search}`);
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  return { pendingHref, stay: () => setPendingHref(null) };
}

function LeaveDialog({ dirty }: { dirty: boolean }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const { pendingHref, stay } = useLeaveGuard(dirty);

  return (
    <Dialog open={pendingHref !== null} onOpenChange={(open) => !open && stay()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isAr ? "تغييرات غير محفوظة" : "Unsaved changes"}</DialogTitle>
          <DialogDescription>
            {isAr
              ? "لديك تعديلات غير محفوظة. لو غادرت الصفحة دلوقتي هتضيع."
              : "You have unsaved changes. Leaving now will discard them."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={stay}>
            {isAr ? "البقاء في الصفحة" : "Stay on page"}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              if (pendingHref) router.push(pendingHref);
              stay();
            }}
          >
            {isAr ? "تجاهل والمغادرة" : "Discard and leave"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface AdminFormPageProps {
  back: { href: string; label: string };
  crumbs: string[];
  title: string;
  description?: string;
  /** Buttons shown beside the title. */
  actions?: React.ReactNode;
  /** Buttons shown under the last section. */
  footer?: React.ReactNode;
  notice?: React.ReactNode;
  aside?: React.ReactNode;
  dirty?: boolean;
  onSubmit?: React.FormEventHandler<HTMLFormElement>;
  children: React.ReactNode;
}

/** Full-page layout shared by the dashboard's create, edit and detail screens. */
export function AdminFormPage({
  back,
  crumbs,
  title,
  description,
  actions,
  footer,
  notice,
  aside,
  dirty = false,
  onSubmit,
  children,
}: AdminFormPageProps) {
  const content = (
    <>
      {notice}

      <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="outline" size="sm">
              <Link href={back.href}>
                <ArrowRight className="ltr:rotate-180" />
                {back.label}
              </Link>
            </Button>
            <Breadcrumb>
              <BreadcrumbList>
                {crumbs.map((crumb, index) => (
                  <React.Fragment key={crumb}>
                    {index > 0 ? <BreadcrumbSeparator>/</BreadcrumbSeparator> : null}
                    <BreadcrumbItem>
                      {index === crumbs.length - 1 ? (
                        <BreadcrumbPage>{crumb}</BreadcrumbPage>
                      ) : (
                        crumb
                      )}
                    </BreadcrumbItem>
                  </React.Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <h1 className="text-2xl leading-8 font-bold text-primary">{title}</h1>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>

      <div
        className={cn(
          "grid items-start gap-5",
          aside ? "lg:grid-cols-[minmax(0,1fr)_19rem]" : "grid-cols-1",
        )}
      >
        <div className="flex min-w-0 flex-col gap-5">
          {children}
          {footer ? (
            <Card className="flex-row flex-wrap items-center gap-2 p-4">{footer}</Card>
          ) : null}
        </div>
        {aside ? <aside className="flex flex-col gap-5">{aside}</aside> : null}
      </div>

      <LeaveDialog dirty={dirty} />
    </>
  );

  return onSubmit ? (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      {content}
    </form>
  ) : (
    <div className="flex flex-col gap-5">{content}</div>
  );
}

export function FormSection({
  title,
  description,
  action,
  className,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-bold text-primary">{title}</h2>
          {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className={cn("grid grid-cols-1 gap-4", className)}>{children}</div>
    </Card>
  );
}

/** Label / value line used by the side summaries and detail screens. */
export function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border pb-2 text-sm last:border-b-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-end font-medium">{children}</span>
    </div>
  );
}

/** Shown when a detail or edit address points at a record that does not exist. */
export function RecordNotFound({ back }: { back: { href: string; label: string } }) {
  const isAr = useLocale() === "ar";
  return (
    <Card className="items-center gap-3 p-8 text-center">
      <h1 className="text-lg font-bold text-primary">
        {isAr ? "السجل غير موجود" : "Record not found"}
      </h1>
      <p className="text-sm text-muted-foreground">
        {isAr
          ? "قد يكون اتحذف أو إن الرابط غير صحيح."
          : "It may have been removed, or the link is wrong."}
      </p>
      <Button asChild>
        <Link href={back.href}>{back.label}</Link>
      </Button>
    </Card>
  );
}
