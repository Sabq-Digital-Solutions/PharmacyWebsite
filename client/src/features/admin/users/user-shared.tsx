"use client";

import { useLocale } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { AdminBranch, AdminUserRole, AdminUserStatus } from "@/types/admin";

export const USERS_PATH = "/admin/users";

export const ALL_BRANCHES_LABEL = "جميع الفروع (4)";

export const ROLE_LABELS: Record<AdminUserRole, string> = {
  owner: "Owner",
  manager: "Manager",
  pharmacist: "Pharmacist",
  inventory_staff: "Inventory Staff",
  customer_service: "Customer Service / Staff",
};

export const STATUS_LABELS: Record<AdminUserStatus, { ar: string; en: string }> = {
  active: { ar: "نشط", en: "Active" },
  pending_invite: { ar: "دعوة معلقة", en: "Pending Invite" },
  inactive: { ar: "غير نشط", en: "Inactive" },
  suspended: { ar: "موقوف / معطل", en: "Suspended" },
};

export const PERMISSION_ROWS = [
  { key: "overview", ar: "نظرة عامة ومؤشرات الأداء", en: "Dashboard Overview" },
  { key: "users", ar: "إدارة المستخدمين والصلاحيات", en: "Users & Roles" },
  { key: "products", ar: "إدارة المنتجات والكتالوج", en: "Products & Catalog" },
  { key: "inventory", ar: "إدارة المخزون والتحويلات", en: "Inventory & Transfers" },
  { key: "orders", ar: "إدارة الطلبات والتجهيز", en: "Orders & Fulfillment" },
  { key: "pharmacist_review", ar: "اعتماد ومراجعة الروشتات الطبية", en: "Pharmacist Rx Review" },
  { key: "insurance_review", ar: "مراجعة طلبات التأمين الطبي", en: "Insurance Claims Review" },
  { key: "branches", ar: "إدارة الفروع والمخزن المركزي", en: "Branches & Warehouse" },
  { key: "pos", ar: "تكامل أنظمة نقاط البيع POS", en: "POS Integration" },
  { key: "reports", ar: "التقارير والتحليلات المالية", en: "Reports & Analytics" },
];

/** Staff records keep branch names, sometimes in a short form ("المخزن المركزي"). */
export function getUserBranchIds(userBranches: string[], branches: AdminBranch[]): string[] {
  if (userBranches.includes(ALL_BRANCHES_LABEL)) return branches.map((branch) => branch.id);
  return branches
    .filter((branch) => userBranches.some((name) => branch.name.startsWith(name)))
    .map((branch) => branch.id);
}

export function getBranchNames(ids: string[], branches: AdminBranch[]): string[] {
  if (branches.length > 0 && ids.length === branches.length) return [ALL_BRANCHES_LABEL];
  return branches.filter((branch) => ids.includes(branch.id)).map((branch) => branch.name);
}

export function UserStatusBadge({ status }: { status: AdminUserStatus }) {
  const isAr = useLocale() === "ar";
  const variant = (
    { active: "success", pending_invite: "warning", inactive: "outline", suspended: "destructive" } as const
  )[status];
  return <Badge variant={variant}>{STATUS_LABELS[status][isAr ? "ar" : "en"]}</Badge>;
}
