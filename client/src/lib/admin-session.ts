import "server-only";
import { cache } from "react";
import { auth } from "@/auth";
import { redirect } from "@/i18n/navigation";
import { isStaffRole } from "@/lib/admin-access";
import { ADMIN_LOGIN_PATH } from "@/lib/admin-return-path";
import type { AdminStaffIdentity } from "@/types/admin";

const getSession = cache(async () => auth());

/** Returns the signed-in staff member, or redirects to the staff login with a return path. */
export async function requireStaff(
  locale: string,
  returnPath: string,
): Promise<AdminStaffIdentity> {
  const session = await getSession();
  const role = session?.user.role;
  if (!isStaffRole(role)) {
    return redirect({
      href: { pathname: ADMIN_LOGIN_PATH, query: { callbackUrl: returnPath } },
      locale,
    });
  }
  return { name: session?.user.name ?? "", role };
}
