"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import {
  FileText,
  Languages,
  LogIn,
  MapPin,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  User,
  UserPlus,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SEED_CATEGORIES } from "@/data/seed";
import type { Locale } from "@/types/domain";

const emptySubscribe = () => () => {};

export function MobileDrawer() {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";
  const [open, setOpen] = React.useState(false);

  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isDark = isMounted && resolvedTheme === "dark";
  const nextLocale = locale === "ar" ? "en" : "ar";

  const quickLinks = [
    { href: "/", label: t("home") },
    { href: "/categories", label: t("allCategories") },
    { href: "/offers", label: t("offers") },
    { href: "/brands", label: t("brands") },
    { href: "/track-order", label: locale === "ar" ? "تتبع الطلب" : "Track Order" },
    { href: "/branches", label: tc("branches") },
    { href: "/faq", label: locale === "ar" ? "الأسئلة الشائعة" : "FAQ" },
    { href: "/contact", label: t("contactUs") },
  ];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={tc("menu")}
          className="text-foreground"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side={locale === "ar" ? "right" : "left"}
        className="w-[88vw] max-w-sm overflow-y-auto p-0"
      >
        <SheetHeader className="border-b border-border bg-secondary/50 px-5 py-4 text-start">
          <SheetTitle className="text-base font-bold text-primary">
            {tc("brandName")}
          </SheetTitle>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 text-info" />
            <span>{tc("deliveryBanner")}</span>
          </p>
        </SheetHeader>

        <div className="flex flex-col gap-5 p-5">
          {isAuthenticated ? (
            <Button asChild variant="secondary" size="sm" className="h-10 justify-start gap-2 border border-border text-primary">
              <Link href="/account" onClick={() => setOpen(false)}>
                <User className="size-4" />
                <span>{tc("myAccount")}</span>
              </Link>
            </Button>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <Button asChild variant="default" size="sm" className="h-10 gap-1.5">
                <Link href="/auth/sign-in" onClick={() => setOpen(false)}>
                  <LogIn className="size-4" />
                  <span>{tc("signIn")}</span>
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="h-10 gap-1.5">
                <Link href="/auth/register" onClick={() => setOpen(false)}>
                  <UserPlus className="size-4" />
                  <span>{tc("createAccount")}</span>
                </Link>
              </Button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <Button asChild variant="accent" size="sm" className="h-10">
              <Link href="/services/prescription" onClick={() => setOpen(false)}>
                <FileText className="size-4" />
                <span>{tc("orderByPrescription")}</span>
              </Link>
            </Button>
            <Button asChild variant="default" size="sm" className="h-10">
              <Link href="/services/insurance" onClick={() => setOpen(false)}>
                <ShieldCheck className="size-4" />
                <span>{tc("orderByInsurance")}</span>
              </Link>
            </Button>
          </div>

          <Separator />

          <nav className="flex flex-col gap-1">
            {quickLinks.map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <Separator />

          <div className="flex flex-col gap-2">
            <p className="px-3 text-xs font-semibold text-muted-foreground">
              {t("allCategories")}
            </p>
            <div className="flex flex-col gap-0.5">
              {SEED_CATEGORIES.slice(0, 8).map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                >
                  {category.name[locale]}
                </Link>
              ))}
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10 gap-2"
              onClick={() => {
                setOpen(false);
                router.replace(pathname, { locale: nextLocale });
              }}
            >
              <Languages className="size-4" />
              <span>{tc("switchLanguage")}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10 gap-2"
              onClick={() => setTheme(isDark ? "light" : "dark")}
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
              <span>{isDark ? tc("lightMode") : tc("darkMode")}</span>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
