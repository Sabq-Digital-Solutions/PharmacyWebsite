import * as React from "react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface EmptyStateCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyStateCard({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateCardProps) {
  return (
    <Card className="items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
        {icon}
      </div>
      <div className="flex max-w-md flex-col gap-1.5">
        <h3 className="text-lg leading-6 font-bold text-foreground">{title}</h3>
        <p className="text-sm leading-5.5 text-muted-foreground">
          {description}
        </p>
      </div>
      {actionLabel && actionHref ? (
        <Button asChild variant="default" className="mt-1">
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      ) : actionLabel && onAction ? (
        <Button
          type="button"
          variant="default"
          className="mt-1"
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      ) : null}
    </Card>
  );
}
