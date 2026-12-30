import "server-only";
import type { AdminStaffAccount } from "@/types/admin";

/**
 * MOCK staff accounts for the frontend phase, one per role. Not real credentials.
 * Kept server-only so the password never reaches the client bundle.
 * Delete this file once `authorize()` calls the backend.
 */
export const MOCK_STAFF_PASSWORD = "mock-staff-1234";

export const MOCK_STAFF_ACCOUNTS: AdminStaffAccount[] = [
  { id: "staff-mock-owner", name: "د. محمود عمران", email: "owner@staff.alomran.test", role: "owner", branch: { ar: "جميع الفروع (السويس)", en: "All branches (Suez)" } },
  { id: "staff-mock-manager", name: "د. مريم عادل", email: "manager@staff.alomran.test", role: "manager", branch: { ar: "فرع مدينة فيصل", en: "Faisal City branch" } },
  { id: "staff-mock-pharmacist", name: "د. سارة أحمد", email: "pharmacist@staff.alomran.test", role: "pharmacist", branch: { ar: "فرع حي الأربعين", en: "El-Arbaeen branch" } },
  { id: "staff-mock-inventory", name: "أ. كريم حسن", email: "inventory@staff.alomran.test", role: "inventory_staff", branch: { ar: "المخزن المركزي", en: "Central warehouse" } },
  { id: "staff-mock-support", name: "أ. ندى طارق", email: "support@staff.alomran.test", role: "customer_service", branch: { ar: "فرع شارع الجيش", en: "Al-Geish St. branch" } },
];
