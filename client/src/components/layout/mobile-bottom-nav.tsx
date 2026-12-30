"use client";

import { useSession } from "next-auth/react";
import {
  Headset,
  Home,
  LayoutGrid,
  ShoppingCart,
  User,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OPEN_ASSISTANT_EVENT } from "@/components/shared/pharmacy-chatbot";
import { useStorefront } from "@/components/shared/storefront-context";

export function MobileBottomNav() {
  const tc = useTranslations("common");
  const tn = useTranslations("nav");
  const pathname = usePathname();
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";
  const { cartCount } = useStorefront();

  const items = [
    { href: "/", label: tn("home"), icon: Home, match: (p: string) => p === "/" },
    { href: "/categories", label: tn("categoriesShort"), icon: LayoutGrid, match: (p: string) => p.startsWith("/categories") },
    { href: "/cart", label: tc("cart"), icon: ShoppingCart, match: (p: string) => p.startsWith("/cart"), badge: cartCount },
    { href: "/services", label: tc("assistant"), icon: Headset, match: (p: string) => p.startsWith("/services"), assistant: true },
    {
      href: isAuthenticated ? "/account" : "/auth/sign-in",
      label: isAuthenticated ? tc("myAccount") : tc("signInShort"),
      icon: User,
      match: (p: string) =>
        p.startsWith("/account") || p.startsWith("/orders") || p.startsWith("/auth"),
    },
  ];

  // Sign-in screens stand on their own, as in the design.
  if (pathname.startsWith("/auth")) return null;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname);
          const className = `relative flex h-full flex-col items-center justify-center gap-1 text-[11px] leading-4 font-medium transition-colors ${ active ? "text-primary" : "text-muted-foreground hover:text-primary" }`;
          const content = (
            <>
              <span
                className={`relative flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                  active ? "bg-secondary text-primary" : ""
                }`}
              >
                <Icon className="size-4.5" />
                {typeof item.badge === "number" && item.badge > 0 ? (
                  <Badge
                    variant="accent"
                    className="absolute -top-0.5 inset-e-2 h-4.5 min-w-4.5 justify-center px-1 text-[10px] leading-none font-bold"
                  >
                    {item.badge}
                  </Badge>
                ) : null}
              </span>
              <span className={`truncate ${active ? "font-bold" : ""}`}>{item.label}</span>
            </>
          );
          return "assistant" in item ? (
            <Button
              key={item.label}
              type="button"
              variant="ghost"
              className={`${className} h-full rounded-none px-0`}
              onClick={() => window.dispatchEvent(new Event(OPEN_ASSISTANT_EVENT))}
            >
              {content}
            </Button>
          ) : (
            <Link key={item.label} href={item.href} className={className}>
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
