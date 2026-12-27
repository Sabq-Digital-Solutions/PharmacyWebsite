import { ADMIN_SEED_ROLES } from "@/data/admin-seed";
import type {
  AdminModuleId,
  AdminPermissionKey,
  AdminUserRole,
} from "@/types/admin";

/**
 * Which rule opens each dashboard module. Modules without a key in the permission
 * matrix fail closed to the owner, except notifications, which every role gets
 * (the list itself is filtered to the modules that role can open).
 */
type ModuleRule = AdminPermissionKey | "owner_only" | "all_staff";

const ADMIN_MODULES: Record<AdminModuleId, { path: string; rule: ModuleRule }> = {
  overview: { path: "/admin", rule: "overview" },
  users: { path: "/admin/users", rule: "users" },
  products: { path: "/admin/products", rule: "products" },
  inventory: { path: "/admin/inventory", rule: "inventory" },
  orders: { path: "/admin/orders", rule: "orders" },
  branches: { path: "/admin/branches", rule: "branches" },
  pos: { path: "/admin/pos", rule: "pos" },
  customers: { path: "/admin/customers", rule: "insurance_review" },
  reports: { path: "/admin/reports", rule: "reports" },
  offers: { path: "/admin/offers", rule: "owner_only" },
  content: { path: "/admin/content", rule: "owner_only" },
  notifications: { path: "/admin/notifications", rule: "all_staff" },
  settings: { path: "/admin/settings", rule: "owner_only" },
};

export function isStaffRole(role: unknown): role is AdminUserRole {
  return ADMIN_SEED_ROLES.some((definition) => definition.id === role);
}

export function hasPermission(role: AdminUserRole, key: AdminPermissionKey): boolean {
  return ADMIN_SEED_ROLES.some(
    (definition) => definition.id === role && definition.permissions[key] === true,
  );
}

export function canAccessModule(role: AdminUserRole, moduleId: AdminModuleId): boolean {
  const { rule } = ADMIN_MODULES[moduleId];
  if (rule === "all_staff") return true;
  if (rule === "owner_only") return role === "owner";
  return hasPermission(role, rule);
}

export function getModulePath(moduleId: AdminModuleId): string {
  return ADMIN_MODULES[moduleId].path;
}

export function canAccessPath(role: AdminUserRole, path: string): boolean {
  const match = (Object.keys(ADMIN_MODULES) as AdminModuleId[]).find(
    (moduleId) => ADMIN_MODULES[moduleId].path === path,
  );
  return match !== undefined && canAccessModule(role, match);
}
