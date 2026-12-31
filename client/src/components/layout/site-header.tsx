"use client";

import * as React from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  Bell,
  FileText,
  Heart,
  MapPin,
  ScanBarcode,
  Search,
  ShoppingCart,
  User,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { MegaMenu } from "@/components/layout/mega-menu";
import { MobileAppBar } from "@/components/layout/mobile-app-bar";
import { MobileDrawer } from "@/components/layout/mobile-drawer";
import { useStorefront } from "@/components/shared/storefront-context";

export function SiteHeader() {
  const tc = useTranslations("common");
  const tn = useTranslations("nav");
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";
  const { cartCount, wishlistIds, unreadNotificationsCount } = useStorefront();
  const [query, setQuery] = React.useState("");

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  const desktopNavLinks = [
    { href: "/", label: tn("home"), match: (p: string) => p === "/" },
    {
      href: "/categories/medicines",
      label: tn("medicines"),
      match: (p: string) => p === "/categories/medicines",
    },
    {
      href: "/categories/skincare-body",
      label: tn("skincare"),
      match: (p: string) => p === "/categories/skincare-body",
    },
    {
      href: "/categories/hair-care",
      label: tn("haircare"),
      match: (p: string) => p === "/categories/hair-care",
    },
    {
      href: "/categories/vitamins-nutrition",
      label: tn("vitamins"),
      match: (p: string) => p === "/categories/vitamins-nutrition",
    },
    {
      href: "/categories/mom-and-baby",
      label: tn("momAndBaby"),
      match: (p: string) => p === "/categories/mom-and-baby",
    },
    {
      href: "/brands",
      label: tn("brands"),
      match: (p: string) => p.startsWith("/brands"),
    },
    {
      href: "/offers",
      label: tn("offers"),
      match: (p: string) => p.startsWith("/offers"),
    },
    {
      href: "/services",
      label: tn("services"),
      match: (p: string) => p.startsWith("/services"),
    },
  ];

  return (
    <header
      id="top"
      className="sticky top-0 z-40 border-b border-border bg-card shadow-xs"
    >
      <div className="max-lg:hidden">
        <AnnouncementBar />
      </div>

      {/* Mobile Compact Header (< lg): the home page only; inner pages get an app bar. */}
      {pathname !== "/" ? <MobileAppBar pathname={pathname} /> : null}
      <div className={pathname === "/" ? "flex flex-col gap-3 px-4 py-3 lg:hidden" : "hidden"}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {/* Keyed so it closes on any navigation, including browser back. */}
            <MobileDrawer key={pathname} />
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/images/logo-header.webp"
                alt={tc("brandName")}
                width={175}
                height={96}
                priority
                className="h-9 w-auto object-contain dark:hidden"
              />
              <Image
                src="/images/logo-footer.webp"
                alt={tc("brandName")}
                width={175}
                height={96}
                priority
                className="hidden h-9 w-auto object-contain dark:block"
              />
            </Link>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              asChild
              variant="secondary"
              size="xs"
              className="h-8 gap-1 rounded-full border border-border px-2.5 text-xs font-medium text-primary"
            >
              <Link href="/branches">
                <MapPin className="size-3.5 text-info" />
                <span>{tc("city")}</span>
              </Link>
            </Button>

            <Button
              asChild
              variant="ghost"
              size="icon-sm"
              aria-label={tc("wishlist")}
              className="relative rounded-full text-foreground"
            >
              <Link href="/wishlist">
                <Heart className="size-5" />
                {wishlistIds.length > 0 ? (
                  <Badge
                    variant="info"
                    className="absolute -top-0.5 -inset-e-0.5 h-4 min-w-4 justify-center px-1 text-[10px] leading-none font-bold"
                  >
                    {wishlistIds.length}
                  </Badge>
                ) : null}
              </Link>
            </Button>
          </div>
        </div>

        <form onSubmit={handleSearch} className="relative flex items-center">
          <Search className="pointer-events-none absolute inset-s-3.5 size-4 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tc("mobileSearchPlaceholder")}
            className="h-11 rounded-lg bg-background pe-11 ps-10 text-sm"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={tc("search")}
            onClick={() => toast.info(tc("mobileSearchPlaceholder"))}
            className="absolute inset-e-2 text-info hover:bg-secondary"
          >
            <ScanBarcode className="size-4.5" />
          </Button>
        </form>
      </div>

      {/* Desktop Header (>= lg) */}
      <div className="hidden lg:block">
        <div className="mx-auto flex h-18 max-w-330 items-center justify-between gap-6 px-8">
          <Link href="/" className="inline-flex shrink-0 items-center">
            <Image
              src="/images/logo-header.webp"
              alt={tc("brandName")}
              width={175}
              height={96}
              priority
              className="h-12 w-auto object-contain dark:hidden"
            />
            <Image
              src="/images/logo-footer.webp"
              alt={tc("brandName")}
              width={175}
              height={96}
              priority
              className="hidden h-12 w-auto object-contain dark:block"
            />
          </Link>

          <form
            onSubmit={handleSearch}
            className="relative flex max-w-2xl flex-1 items-center"
          >
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tc("searchPlaceholder")}
              className="h-11 rounded-md border-border bg-background pe-24 ps-4 text-sm"
            />
            <Button
              type="submit"
              variant="default"
              size="sm"
              className="absolute inset-e-1.5 h-8.5 gap-1.5 px-4 text-xs font-semibold"
            >
              <Search className="size-3.5" />
              <span>{tc("search")}</span>
            </Button>
          </form>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              asChild
              variant="ghost"
              size="icon-sm"
              aria-label="Notifications"
              className="relative text-foreground hover:bg-secondary hover:text-primary"
            >
              <Link href="/notifications">
                <Bell className="size-4.5" />
                {unreadNotificationsCount > 0 ? (
                  <Badge
                    variant="destructive"
                    className="absolute -top-0.5 -inset-e-0.5 h-4 min-w-4 justify-center px-1 text-[10px] leading-none font-bold"
                  >
                    {unreadNotificationsCount}
                  </Badge>
                ) : null}
              </Link>
            </Button>

            <Button
              asChild
              variant="ghost"
              size="icon-sm"
              aria-label={tc("wishlist")}
              className="relative text-foreground hover:bg-secondary hover:text-primary"
            >
              <Link href="/wishlist">
                <Heart className="size-4.5" />
                {wishlistIds.length > 0 ? (
                  <Badge
                    variant="info"
                    className="absolute -top-0.5 -inset-e-0.5 h-4 min-w-4 justify-center px-1 text-[10px] leading-none font-bold"
                  >
                    {wishlistIds.length}
                  </Badge>
                ) : null}
              </Link>
            </Button>

            <Button
              asChild
              variant={isAuthenticated ? "secondary" : "ghost"}
              size="sm"
              className={`h-10 gap-2 px-3 text-sm font-medium ${
                isAuthenticated
                  ? "border border-border text-primary hover:bg-secondary/80"
                  : "text-foreground hover:bg-secondary hover:text-primary"
              }`}
            >
              <Link href={isAuthenticated ? "/account" : "/auth/sign-in"}>
                <User className="size-4.5" />
                <span>{isAuthenticated ? tc("myAccount") : tc("signIn")}</span>
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-10 gap-2 rounded-md border-border px-3.5 text-sm font-medium text-foreground hover:bg-secondary hover:text-primary"
            >
              <Link href="/cart">
                <ShoppingCart className="size-4.5 text-primary" />
                <span>{tc("cart")}</span>
                <Badge
                  variant="accent"
                  className="h-6 min-w-6 justify-center px-1.5 text-xs font-bold tabular-nums"
                >
                  {cartCount}
                </Badge>
              </Link>
            </Button>
          </div>
        </div>

        <div className="border-t border-border bg-card">
          <div className="mx-auto flex h-13 max-w-330 items-center justify-between gap-4 px-8">
            <nav
              aria-label="Main navigation"
              className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto overflow-y-hidden py-1"
            >
              <Button
                asChild
                variant="ghost"
                size="sm"
                className={`h-9 px-2.5 text-sm whitespace-nowrap active:translate-y-0 ${
                  pathname === "/"
                    ? "relative rounded-none border-0 font-semibold text-primary hover:bg-transparent after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary"
                    : "font-medium text-muted-foreground hover:bg-secondary hover:text-primary"
                }`}
              >
                <Link href="/">{tn("home")}</Link>
              </Button>
              <MegaMenu key={pathname} />
              {desktopNavLinks.slice(1).map((item) => {
                const active = item.match(pathname);
                return (
                  <Button
                    key={item.label}
                    asChild
                    variant="ghost"
                    size="sm"
                    className={`h-9 px-2.5 text-sm whitespace-nowrap active:translate-y-0 ${
                      active
                        ? "relative rounded-none border-0 font-semibold text-primary hover:bg-transparent after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary"
                        : "font-medium text-muted-foreground hover:bg-secondary hover:text-primary"
                    }`}
                  >
                    <Link href={item.href}>{item.label}</Link>
                  </Button>
                );
              })}
            </nav>

            <Button
              asChild
              variant="accent"
              size="sm"
              className="h-9 shrink-0 gap-1.5 rounded-md px-4 text-sm font-semibold"
            >
              <Link href="/services/prescription">
                <FileText className="size-4" />
                <span>{tc("orderByPrescription")}</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
