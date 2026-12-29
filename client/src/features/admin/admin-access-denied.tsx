import { ClipboardList, LayoutGrid, ShieldAlert, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import type { AdminStaffIdentity, AdminUserRole } from "@/types/admin";

const ROLE_LABELS: Record<AdminUserRole, string> = {
  owner: "مالك النظام (Owner)",
  manager: "مدير فرع (Manager)",
  pharmacist: "صيدلي (Pharmacist)",
  inventory_staff: "مسؤول مخزون (Inventory)",
  customer_service: "خدمة عملاء (Support)",
};

interface AdminAccessDeniedProps {
  staff?: AdminStaffIdentity;
}

/**
 * 1:1 with Figma Phase 15 — Access Denied (42:69943).
 */
export async function AdminAccessDenied({ staff }: AdminAccessDeniedProps) {
  const t = await getTranslations("adminAccess");
  const staffName = staff?.name || "د. سارة خليل";
  const roleLabel = staff?.role ? ROLE_LABELS[staff.role] : "صيدلي (Pharmacist)";

  return (
    <div className="flex min-h-[70dvh] items-center justify-center py-8">
      <Card
        data-testid="admin-access-denied"
        className="relative w-full max-w-2xl items-center gap-5 overflow-hidden rounded-2xl border border-border bg-card p-6 pt-8 text-center shadow-md sm:p-10"
      >
        {/* Top gradient bar matching Figma 42:69943 */}
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-1 bg-linear-to-l from-brand-navy via-info to-accent"
        />

        <span className="flex size-14 items-center justify-center rounded-2xl bg-warning-soft text-warning">
          <ShieldAlert className="size-7" aria-hidden />
        </span>

        <Badge variant="success" className="gap-1.5 rounded-full px-3.5 py-1 text-xs">
          <ShieldCheck className="size-3.5" aria-hidden />
          <span>جلسة نشطة • صلاحيات مقيدة لهذا القسم</span>
        </Badge>

        <div className="flex flex-col gap-2">
          <h1 className="text-xl leading-7 font-bold text-primary sm:text-2xl sm:leading-8">
            {t("deniedTitle")}
          </h1>
          <p className="mx-auto max-w-lg text-xs leading-6 text-muted-foreground sm:text-sm">
            {t("deniedDescription")}
          </p>
        </div>

        {/* Active Identity Strip matching Figma 42:69943 */}
        <div className="grid w-full grid-cols-1 gap-3 rounded-xl border border-border bg-background p-4 text-center sm:grid-cols-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] text-muted-foreground">الحساب النشط</span>
            <span className="text-xs font-bold text-primary sm:text-sm">
              {staffName}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] text-muted-foreground">الدور الوظيفي</span>
            <span className="text-xs font-bold text-info sm:text-sm">
              {roleLabel}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] text-muted-foreground">الفرع المعتمد</span>
            <span className="text-xs font-bold text-primary sm:text-sm">
              حي الأربعين – السويس
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
          <Button asChild size="lg" className="h-11 gap-2 rounded-xl font-semibold">
            <Link href="/admin">
              <LayoutGrid className="size-4" />
              <span>{t("backToOverview")}</span>
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-11 gap-2 rounded-xl bg-card font-semibold text-primary"
          >
            <Link href="/admin/orders">
              <ClipboardList className="size-4 text-info" />
              <span>الأقسام المصرح بها</span>
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
