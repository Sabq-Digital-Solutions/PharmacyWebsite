"use client";

import * as React from "react";
import Image from "next/image";
import {
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  FileEdit,
  Globe,
  HardDrive,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  PanelRightClose,
  PanelRightOpen,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Store,
  Sun,
  Tag,
  Users,
  Warehouse,
} from "lucide-react";
import { useLocale } from "next-intl";
import { useTheme } from "next-themes";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAdmin } from "@/features/admin/admin-context";
import { ADMIN_SEED_ROLES } from "@/data/admin-seed";
import { canAccessModule, getModulePath } from "@/lib/admin-access";
import { ADMIN_LOGIN_PATH } from "@/lib/admin-return-path";
import type { AdminModuleId } from "@/types/admin";
import type { Locale } from "@/types/domain";

const emptySubscribe = () => () => {};

interface NavItem {
  moduleId: AdminModuleId;
  ar: string;
  en: string;
  icon: typeof LayoutDashboard;
  badgeKey?: "orders" | "insurance" | "notifications";
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  { moduleId: "overview", ar: "نظرة عامة", en: "Overview", icon: LayoutDashboard },
  { moduleId: "users", ar: "إدارة المستخدمين والصلاحيات", en: "Users & Roles", icon: Users },
  { moduleId: "products", ar: "المنتجات", en: "Products", icon: Package },
  { moduleId: "inventory", ar: "إدارة المخزون", en: "Inventory", icon: Warehouse },
  { moduleId: "orders", ar: "الطلبات", en: "Orders", icon: ShoppingBag, badgeKey: "orders" },
  { moduleId: "branches", ar: "الفروع", en: "Branches", icon: Store },
  { moduleId: "pos", ar: "التكامل مع نقاط البيع POS", en: "POS Integration", icon: HardDrive },
  { moduleId: "customers", ar: "التأمين والعملاء", en: "Insurance & Customers", icon: Shield, badgeKey: "insurance" },
  { moduleId: "reports", ar: "التقارير والتحليلات", en: "Reports & Analytics", icon: BarChart3 },
  { moduleId: "offers", ar: "العروض والكوبونات", en: "Offers & Coupons", icon: Tag },
  { moduleId: "content", ar: "إدارة محتوى الموقع", en: "Website Content", icon: FileEdit },
  { moduleId: "notifications", ar: "الإشعارات", en: "Notifications", icon: Bell, badgeKey: "notifications" },
  { moduleId: "settings", ar: "الإعدادات", en: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const isMounted = React.useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isDark = isMounted && resolvedTheme === "dark";

  const {
    staff,
    sidebarCollapsed,
    setSidebarCollapsed,
    selectedBranchId,
    setSelectedBranchId,
    globalSearch,
    setGlobalSearch,
    branches,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAdmin();

  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = ADMIN_NAV_ITEMS.filter((item) =>
    canAccessModule(staff.role, item.moduleId)
  );
  const roleName = ADMIN_SEED_ROLES.find((r) => r.id === staff.role)?.name[locale];
  const initials = staff.name
    .split(" ")
    .slice(-2)
    .map((word) => word.charAt(0))
    .join(" ");

  const badgeCounts: Record<"orders" | "insurance" | "notifications", number> = {
    orders: 18,
    insurance: 9,
    notifications: unreadCount,
  };

  const renderSidebarContent = (collapsed: boolean, onNavigate?: () => void) => (
    <div className="flex h-full flex-col bg-brand-navy text-white">
      {/* Brand Header */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-white/10 px-4 ${
          collapsed ? "justify-center" : "justify-between"
        }`}
      >
        {!collapsed ? (
          <Link href="/admin" onClick={onNavigate} className="flex items-center gap-2.5">
            <Image
              src="/images/logo-footer.webp"
              alt={isAr ? "صيدليات آل عمران" : "Al-Omran Pharmacies"}
              width={110}
              height={60}
              className="h-9 w-auto object-contain"
              priority
            />
          </Link>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={isAr ? "طي القائمة الجانبية" : "Toggle sidebar"}
          onClick={() => setSidebarCollapsed((c) => !c)}
          className="hidden text-white/80 hover:bg-white/10 hover:text-white lg:inline-flex"
        >
          {collapsed ? (
            <PanelRightOpen className="size-4.5" />
          ) : (
            <PanelRightClose className="size-4.5" />
          )}
        </Button>
      </div>

      {/* Navigation List */}
      <nav
        aria-label={isAr ? "القائمة الرئيسية للوحة التحكم" : "Admin main navigation"}
        className="no-scrollbar flex flex-1 flex-col gap-1 overflow-y-auto px-2.5 py-3"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const href = getModulePath(item.moduleId);
          const active =
            item.moduleId === "overview"
              ? pathname === href
              : pathname === href || pathname.startsWith(`${href}/`);
          const count = item.badgeKey ? badgeCounts[item.badgeKey] : 0;

          return (
            <Link
              key={item.moduleId}
              href={href}
              onClick={onNavigate}
              title={collapsed ? (isAr ? item.ar : item.en) : undefined}
              className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                collapsed ? "justify-center px-2" : "justify-between"
              } ${
                active
                  ? "bg-info text-white shadow-xs"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Icon className="size-4.5 shrink-0" />
                {!collapsed ? (
                  <span className="truncate">{isAr ? item.ar : item.en}</span>
                ) : null}
              </span>

              {!collapsed && count > 0 ? (
                <Badge
                  variant="accent"
                  className="h-5 min-w-5 justify-center rounded-full px-1.5 font-mono text-[11px] font-bold"
                >
                  {count}
                </Badge>
              ) : null}

              {collapsed && count > 0 ? (
                <span className="absolute top-1.5 inset-e-1.5 size-2 rounded-full bg-accent" />
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* Bottom System Badge matching Figma 28:4 */}
      {!collapsed ? (
        <div className="shrink-0 border-t border-white/10 p-3">
          <div className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2.5">
            <ShieldCheck className="size-4.5 shrink-0 text-accent" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">
                {isAr ? "النظام المركزي — السويس" : "Central System — Suez"}
              </p>
              <p className="font-mono text-[10px] text-white/70">
                v2.4 • RBAC Active
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="flex min-h-dvh w-full bg-background text-foreground">
      {/* Desktop Fixed Navy Sidebar */}
      <aside
        className={`sticky top-0 hidden h-dvh shrink-0 transition-[width] duration-200 lg:block ${
          sidebarCollapsed ? "w-18" : "w-65"
        }`}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Topbar matching Figma 28:4 & 28:273 */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            {/* Mobile Sidebar Trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label={isAr ? "فتح القائمة" : "Open menu"}
                  className="shrink-0 lg:hidden"
                >
                  <Menu className="size-4.5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side={isAr ? "right" : "left"}
                className="w-72 border-0 p-0"
              >
                <SheetHeader className="sr-only">
                  <SheetTitle>
                    {isAr ? "قائمة لوحة التحكم" : "Admin Navigation"}
                  </SheetTitle>
                </SheetHeader>
                {renderSidebarContent(false, () => setMobileOpen(false))}
              </SheetContent>
            </Sheet>

            {/* Global Search */}
            <div className="relative hidden max-w-md flex-1 md:block">
              <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="admin-global-search"
                name="globalSearch"
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحث عن طلب، دواء، باركود، أو عميل..."
                    : "Search order, medicine, barcode, or customer..."
                }
                className="h-9.5 bg-background ps-9 text-xs sm:text-sm"
              />
            </div>

            {/* Branch Switcher (compact & fluid on mobile so it never overlaps topbar icons) */}
            <Select value={selectedBranchId} onValueChange={setSelectedBranchId}>
              <SelectTrigger
                aria-label={isAr ? "اختيار الفرع" : "Select branch"}
                className="h-9.5 min-w-0 max-w-36 flex-1 bg-background text-xs font-semibold text-primary sm:max-w-none sm:w-52 sm:flex-none"
              >
                <Building2 className="size-3.5 shrink-0 text-info" />
                <span className="min-w-0 truncate">
                  <SelectValue />
                </span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {isAr ? "جميع الفروع (السويس)" : "All Branches (Suez)"}
                </SelectItem>
                {branches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Live POS Status Pill */}
            {canAccessModule(staff.role, "pos") ? (
              <Link
                href="/admin/pos"
                className="hidden items-center gap-1.5 rounded-md border border-success/25 bg-success-soft px-2.5 py-1.5 text-xs font-semibold text-success-soft-foreground transition-colors hover:opacity-90 xl:inline-flex"
              >
                <RefreshCw className="size-3.5 text-success" />
                <span>{isAr ? "متصل POS" : "POS Connected"}</span>
              </Link>
            ) : null}
          </div>

          {/* Right/End Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Language Switch */}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={isAr ? "تبديل اللغة" : "Switch language"}
              onClick={() =>
                router.replace(pathname, { locale: isAr ? "en" : "ar" })
              }
              className="text-muted-foreground hover:text-primary"
            >
              <Globe className="size-4" />
            </Button>

            {/* Theme Switch */}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={isAr ? "تبديل المظهر" : "Toggle theme"}
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="text-muted-foreground hover:text-primary"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>

            {/* Notifications Popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label={isAr ? "الإشعارات" : "Notifications"}
                  className="relative"
                >
                  <Bell className="size-4 text-primary" />
                  {unreadCount > 0 ? (
                    <Badge
                      variant="accent"
                      className="absolute -top-1.5 -inset-e-1.5 h-4.5 min-w-4.5 justify-center px-1 font-mono text-[10px] leading-none font-bold"
                    >
                      {unreadCount}
                    </Badge>
                  ) : null}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <span className="text-sm font-bold text-primary">
                    {isAr ? "تنبيهات التشغيل" : "Operational Alerts"}
                  </span>
                  <Button
                    type="button"
                    variant="link"
                    size="xs"
                    onClick={markAllNotificationsRead}
                    className="h-auto p-0 text-xs text-info"
                  >
                    {isAr ? "تحديد الكل كمقروء" : "Mark all read"}
                  </Button>
                </div>
                <div className="flex max-h-72 flex-col divide-y divide-border overflow-y-auto">
                  {notifications.map((n) => (
                    <Link
                      key={n.id}
                      href={n.href}
                      onClick={() => markNotificationRead(n.id)}
                      className={`flex flex-col gap-1 px-4 py-3 text-start transition-colors hover:bg-secondary/50 ${
                        !n.read ? "bg-info-soft/40" : ""
                      }`}
                    >
                      <span className="text-xs font-bold text-primary">
                        {n.title}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {n.body}
                      </span>
                      <span className="text-[10px] text-subtle-foreground">
                        {n.timeAgo}
                      </span>
                    </Link>
                  ))}
                </div>
                <div className="border-t border-border p-2 text-center">
                  <Button asChild variant="ghost" size="xs" className="w-full text-info">
                    <Link href="/admin/notifications">
                      {isAr ? "عرض كل الإشعارات" : "View all notifications"}
                    </Link>
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            {/* Admin User Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-10 gap-2 rounded-lg px-2.5"
                >
                  <Avatar className="size-7">
                    <AvatarFallback className="bg-secondary text-[11px] font-bold text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden flex-col items-start text-start sm:flex">
                    <span className="text-xs leading-4 font-bold text-primary">
                      {staff.name}
                    </span>
                    <span className="text-[10px] leading-3.5 text-muted-foreground">
                      {roleName}
                    </span>
                  </div>
                  <ChevronDown className="size-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  {isAr ? "حساب الإدارة (RBAC)" : "Admin Account (RBAC)"}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/">
                    <Store className="size-4" />
                    <span>{isAr ? "الانتقال إلى المتجر الإلكتروني" : "Open Storefront"}</span>
                  </Link>
                </DropdownMenuItem>
                {canAccessModule(staff.role, "settings") ? (
                  <DropdownMenuItem asChild>
                    <Link href="/admin/settings">
                      <Settings className="size-4" />
                      <span>{isAr ? "إعدادات النظام" : "System Settings"}</span>
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={async () => {
                    await signOut({ redirect: false });
                    toast.success(isAr ? "تم تسجيل الخروج" : "Signed out");
                    router.replace(ADMIN_LOGIN_PATH);
                    router.refresh();
                  }}
                >
                  <LogOut className="size-4" />
                  <span>{isAr ? "تسجيل الخروج" : "Sign Out"}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
