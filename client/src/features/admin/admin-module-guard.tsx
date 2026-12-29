import { AdminAccessDenied } from "@/features/admin/admin-access-denied";
import { canAccessModule, getModulePath } from "@/lib/admin-access";
import { requireStaff } from "@/lib/admin-session";
import type { AdminModuleId } from "@/types/admin";

interface AdminModuleGuardProps {
  locale: string;
  moduleId: AdminModuleId;
  children: React.ReactNode;
}

/** Page-level check: a module's view is only rendered for a role that may open it. */
export async function AdminModuleGuard({ locale, moduleId, children }: AdminModuleGuardProps) {
  const staff = await requireStaff(locale, getModulePath(moduleId));
  return canAccessModule(staff.role, moduleId) ? children : <AdminAccessDenied staff={staff} />;
}
