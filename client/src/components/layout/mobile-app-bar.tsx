"use client";

import { ArrowRight, ChevronLeft, Search } from "lucide-react";
import { useLocale } from "next-intl";
import { useStorefront } from "@/components/shared/storefront-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SEED_BRANDS, SEED_CATEGORIES } from "@/data/seed";
import { Link, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/types/domain";

/** Titles of the pages whose path has no name of its own to read. */
const TITLES: Record<string, [string, string]> = {
  "/categories": ["الأقسام", "Categories"],
  "/brands": ["البراندات", "Brands"],
  "/offers": ["العروض", "Offers"],
  "/cart": ["سلة التسوق", "Shopping Cart"],
  "/checkout": ["إتمام الطلب", "Checkout"],
  "/orders": ["طلباتي", "My Orders"],
  "/track-order": ["تتبع الطلب", "Track Order"],
  "/wishlist": ["المفضلة", "Wishlist"],
  "/notifications": ["الإشعارات", "Notifications"],
  "/search": ["البحث", "Search"],
  "/services": ["خدمات الصيدلية", "Pharmacy Services"],
  "/services/prescription": ["اطلب بالروشتة", "Order by Prescription"],
  "/services/insurance": ["طلب تأمين طبي", "Insurance Request"],
  "/account": ["حسابي", "My Account"],
  "/branches": ["فروعنا", "Branches"],
  "/contact": ["تواصل معنا", "Contact Us"],
  "/faq": ["الأسئلة الشائعة", "FAQ"],
  "/about": ["من نحن", "About Us"],
  "/privacy": ["سياسة الخصوصية", "Privacy"],
  "/terms": ["الشروط والأحكام", "Terms"],
  "/returns": ["سياسة الاسترجاع", "Returns"],
};

function getTitle(pathname: string, locale: Locale): string {
  const [, section, slug] = pathname.split("/");
  if (slug) {
    if (section === "categories") {
      return SEED_CATEGORIES.find((item) => item.slug === slug)?.name[locale] ?? "";
    }
    if (section === "brands") {
      return SEED_BRANDS.find((item) => item.slug === slug)?.name[locale] ?? "";
    }
    if (section === "products") return locale === "ar" ? "تفاصيل المنتج" : "Product";
    if (section === "offers") return locale === "ar" ? "تفاصيل العرض" : "Offer";
    if (section === "orders") return locale === "ar" ? "تفاصيل الطلب" : "Order";
  }
  // Sign-in screens carry their own heading under the logo.
  return TITLES[pathname]?.[locale === "ar" ? 0 : 1] ?? "";
}

/** The app-like top bar inner pages use on phones: back, title, one shortcut. */
export function MobileAppBar({ pathname }: { pathname: string }) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const router = useRouter();
  const { cartCount } = useStorefront();

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/");
  };

  let shortcut: React.ReactNode = null;
  if (pathname.startsWith("/auth")) {
    shortcut = (
      <Button asChild variant="ghost" size="sm" className="font-semibold text-primary">
        <Link href="/">
          {isAr ? "المتابعة كضيف" : "Continue as guest"}
          <ChevronLeft className="ltr:rotate-180" />
        </Link>
      </Button>
    );
  } else if (/^\/(categories|brands|products)(\/|$)/.test(pathname)) {
    shortcut = (
      <Button asChild variant="ghost" size="icon">
        <Link href="/search" aria-label={isAr ? "البحث" : "Search"}>
          <Search className="size-5" />
        </Link>
      </Button>
    );
  } else if (pathname === "/cart" && cartCount > 0) {
    shortcut = (
      <Badge variant="secondary" className="px-3 py-1 text-xs font-semibold text-primary">
        {isAr ? `${cartCount} منتج` : `${cartCount} items`}
      </Badge>
    );
  }

  return (
    <div className="flex h-14 items-center justify-between gap-2 px-2 lg:hidden">
      <div className="flex min-w-0 items-center gap-1">
        <Button type="button" variant="ghost" size="icon" aria-label={isAr ? "رجوع" : "Back"} onClick={goBack}>
          <ArrowRight className="size-5 ltr:rotate-180" />
        </Button>
        <p className="truncate text-lg font-bold text-primary">{getTitle(pathname, locale)}</p>
      </div>
      {shortcut}
    </div>
  );
}
