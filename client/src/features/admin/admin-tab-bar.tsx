"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface AdminTabOption<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeVariant?: "accent" | "destructive" | "warning" | "info" | "secondary";
}

interface AdminTabBarProps<T extends string> {
  tabs: AdminTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

/**
 * Exact Figma Dashboard underline sub-tab bar (matching Inventory, Orders,
 * Customers, Branches, POS Integration, and Reports & Analytics frames).
 */
export function AdminTabBar<T extends string>({
  tabs,
  value,
  onChange,
}: AdminTabBarProps<T>) {
  return (
    <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-border">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = value === tab.id;
        return (
          <Button
            key={tab.id}
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange(tab.id)}
            className={`relative h-10 shrink-0 gap-1.5 rounded-none border-0 px-3 text-xs whitespace-nowrap active:translate-y-0 ${
              active
                ? "font-bold text-primary hover:bg-transparent after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary"
                : "font-medium text-muted-foreground hover:bg-secondary/60 hover:text-primary"
            }`}
          >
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
          </Button>
        );
      })}
    </div>
  );
}
