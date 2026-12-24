"use client";

import * as React from "react";
import { MapPin, Moon, Sun, Truck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

export function AnnouncementBar() {
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = isMounted && resolvedTheme === "dark";
  const nextLocale = locale === "ar" ? "en" : "ar";

  return (
    <div className="hidden bg-header text-primary-foreground lg:block dark:text-foreground">
      <div className="mx-auto flex h-8 max-w-330 items-center justify-between px-8 text-xs font-medium leading-4">
        <div className="flex items-center gap-2">
          <Truck className="size-4 text-accent" />
          <span>{tc("deliveryBanner")}</span>
        </div>

        <div className="flex items-center gap-3">
          <Button
            asChild
            variant="ghost"
            size="xs"
            className="h-6 gap-1.5 px-1.5 text-xs font-medium text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/branches">
              <MapPin className="size-3.5" />
              <span>{tc("branches")}</span>
            </Link>
          </Button>
          <span className="opacity-40" aria-hidden="true">
            |
          </span>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => router.replace(pathname, { locale: nextLocale })}
            className="h-6 px-1.5 text-xs font-medium text-white hover:bg-white/10 hover:text-white"
          >
            {tc("switchLanguage")}
          </Button>
          <span className="opacity-40" aria-hidden="true">
            |
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={tc("toggleTheme")}
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="size-6 text-white hover:bg-white/10 hover:text-white"
          >
            {isDark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
