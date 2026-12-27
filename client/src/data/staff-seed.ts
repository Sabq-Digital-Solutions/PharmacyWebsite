import "server-only";
import type { AdminStaffAccount } from "@/types/admin";

/**
 * MOCK staff accounts for the frontend phase, one per role. Not real credentials.
 * Kept server-only so the password never reaches the client bundle.
 * Delete this file once `authorize()` calls the backend.
 */
export const MOCK_STAFF_PASSWORD = "mock-staff-1234";

export const MOCK_STAFF_ACCOUNTS: AdminStaffAccount[] = [
  { id: "staff-mock-owner", name: "د. محمود عمران", email: "owner@staff.alomran.test", role: "owner" },
  { id: "staff-mock-manager", name: "د. مريم عادل", email: "manager@staff.alomran.test", role: "manager" },
  { id: "staff-mock-pharmacist", name: "د. سارة أحمد", email: "pharmacist@staff.alomran.test", role: "pharmacist" },
  { id: "staff-mock-inventory", name: "أ. كريم حسن", email: "inventory@staff.alomran.test", role: "inventory_staff" },
  { id: "staff-mock-support", name: "أ. ندى طارق", email: "support@staff.alomran.test", role: "customer_service" },
];
