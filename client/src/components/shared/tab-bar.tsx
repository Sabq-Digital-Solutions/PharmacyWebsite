"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export interface TabOption<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeVariant?: "accent" | "destructive" | "warning" | "info" | "secondary";
}

// The one tab look used across the storefront and the dashboard (Figma underline bar).
const BAR = "flex w-full flex-wrap items-center justify-start gap-1 border-b border-border";
const ITEM = "relative h-9 flex-none shrink-0 gap-1.5 rounded-none border-0 px-2.5 text-xs whitespace-nowrap";
const IDLE = "font-medium text-muted-foreground hover:bg-secondary/60 hover:text-primary";
const ACTIVE =
  "font-bold text-primary hover:bg-transparent after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary";

function TabFace<T extends string>({ tab }: { tab: TabOption<T> }) {
  const Icon = tab.icon;
  return (
    <>
      {Icon ? <Icon className="size-3.5 shrink-0" /> : null}
      <span>{tab.label}</span>
      {typeof tab.badge === "number" && tab.badge > 0 ? (
        <Badge
          variant={tab.badgeVariant ?? "destructive"}
          className="h-4.5 min-w-4.5 justify-center px-1.5 font-mono text-[10px] leading-none font-bold"
        >
          {tab.badge}
        </Badge>
      ) : null}
    </>
  );
}

/** Tab bar driven by plain state. */
export function TabBar<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div className={cn(BAR, className)}>
      {tabs.map((tab) => (
        <Button
          key={tab.id}
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={value === tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(ITEM, "active:translate-y-0", value === tab.id ? ACTIVE : IDLE)}
        >
          <TabFace tab={tab} />
        </Button>
      ))}
    </div>
  );
}

/** The same bar as the trigger list of a `<Tabs>` with `<TabsContent>` panels. */
export function TabBarList<T extends string>({ tabs, className }: { tabs: TabOption<T>[]; className?: string }) {
  return (
    <TabsList variant="line" className={cn(BAR, "p-0 group-data-horizontal/tabs:h-auto", className)}>
      {tabs.map((tab) => (
        <TabsTrigger
          key={tab.id}
          value={tab.id}
          className={cn(
            ITEM,
            IDLE,
            "after:bg-primary group-data-horizontal/tabs:after:bottom-0 data-active:font-bold data-active:text-primary data-active:hover:bg-transparent dark:data-active:text-primary",
          )}
        >
          <TabFace tab={tab} />
        </TabsTrigger>
      ))}
    </TabsList>
  );
}
