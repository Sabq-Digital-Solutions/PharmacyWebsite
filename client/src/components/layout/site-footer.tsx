"use client";

import Image from "next/image";
import { useSession } from "next-auth/react";
import { Camera, MapPin, Share2, Truck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function SiteFooter() {
  const tf = useTranslations("footer");
  const tn = useTranslations("nav");
  const tc = useTranslations("common");
  const locale = useLocale();
  const isAr = locale === "ar";
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const quickLinks = [
    { href: "/", label: tn("home") },
    { href: "/categories", label: tn("allCategories") },
    { href: "/offers", label: tn("offers") },
    { href: "/brands", label: tn("brands") },
    { href: "/services", label: tn("services") },
  ];

  const accountLinks = isAuthenticated
    ? [
        { href: "/account", label: tc("myAccount") },
        { href: "/orders", label: tn("myOrders") },
        { href: "/wishlist", label: tc("wishlist") },
        { href: "/track-order", label: isAr ? "تتبع الطلب" : "Track Order" },
      ]
    : [
        { href: "/auth/sign-in", label: tc("signIn") },
        { href: "/auth/register", label: tc("createAccount") },
        { href: "/wishlist", label: tc("wishlist") },
        { href: "/track-order", label: isAr ? "تتبع الطلب" : "Track Order" },
      ];

  const supportLinks = [
    { href: "/contact", label: tn("contactUs") },
    { href: "/branches", label: tn("ourBranches") },
    { href: "/about", label: isAr ? "من نحن" : "About Us" },
    { href: "/faq", label: isAr ? "الأسئلة الشائعة" : "FAQ" },
    { href: "/terms", label: tn("terms") },
    { href: "/privacy", label: tn("privacy") },
    { href: "/returns", label: tn("returns") },
  ];

  return (
    <footer
      id="footer"
      className="bg-footer pb-20 text-footer-foreground lg:pb-0"
    >
      <div className="mx-auto max-w-330 px-4 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-4">
            <Image
              src="/images/logo-footer.webp"
              alt={tc("brandName")}
              width={175}
              height={96}
              className="h-12 w-auto self-start object-contain"
            />
            <p className="max-w-sm text-sm leading-6 text-footer-foreground/85">
              {tf("description")}
            </p>
            <div className="flex items-center gap-2 text-xs font-medium text-footer-foreground">
              <MapPin className="size-4 text-accent" />
              <span>{tc("city")}</span>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={isAr ? "إنستجرام" : "Instagram"}
                onClick={() =>
                  toast.info(
                    isAr
                      ? "تابع صيدليات آل عمران على إنستجرام"
                      : "Follow Al-Omran Pharmacies on Instagram"
                  )
                }
                className="size-8 rounded-md bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <Camera className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={isAr ? "مشاركة الموقع" : "Share website"}
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.origin);
                  }
                  toast.success(
                    isAr
                      ? "تم نسخ رابط صيدليات آل عمران"
                      : "Al-Omran Pharmacies link copied"
                  );
                }}
                className="size-8 rounded-md bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <Share2 className="size-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-3">
            <h3 className="text-sm font-bold text-white">{tf("quickLinks")}</h3>
            <ul className="flex flex-col gap-2 text-sm">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-footer-foreground/80 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-2">
            <h3 className="text-sm font-bold text-white">{tf("account")}</h3>
            <ul className="flex flex-col gap-2 text-sm">
              {accountLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-footer-foreground/80 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-3">
            <h3 className="text-sm font-bold text-white">
              {tf("customerService")}
            </h3>
            <ul className="flex flex-col gap-2 text-sm">
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-footer-foreground/80 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-white/15" />

        <div className="flex flex-col items-start justify-between gap-3 text-xs text-footer-foreground/80 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Truck className="size-4 text-accent" />
            <span>{tf("deliveryNote")}</span>
          </div>
          <p>{tf("copyright")}</p>
        </div>
      </div>
    </footer>
  );
}
