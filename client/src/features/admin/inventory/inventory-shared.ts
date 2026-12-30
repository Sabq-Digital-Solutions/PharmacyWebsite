import type { AdminUserRole } from "@/types/admin";

export const INVENTORY_PATH = "/admin/inventory";

/** Who may post a stock change without sending it for approval. */
export function canApproveStock(role: AdminUserRole): boolean {
  return role === "owner" || role === "manager";
}

export interface StockAdjustment {
  id: string;
  reference: string;
  inventoryId: string;
  productName: string;
  locationName: string;
  delta: number;
  reason: string;
  explanation: string;
  createdBy: string;
  status: "draft" | "pending_approval" | "executed";
}

export const INITIAL_ADJUSTMENTS: StockAdjustment[] = [];

export interface StockCountSession {
  id: string;
  code: string;
  location: string;
  scope: string;
  countedItems: number;
  totalItems: number;
  varianceUnits: number;
  assignee: string;
  status: "draft" | "in_progress" | "pending_review" | "approved";
  date: string;
  name?: string;
}

export const INITIAL_COUNTS: StockCountSession[] = [
  {
    id: "cnt-1",
    code: "CNT-2026-084",
    location: "فرع حي الأربعين",
    scope: "الأدوية الوصفية (Rx)",
    countedItems: 148,
    totalItems: 160,
    varianceUnits: -3,
    assignee: "أ. كريم حسن",
    status: "in_progress",
    date: "2026-12-27",
  },
  {
    id: "cnt-2",
    code: "CNT-2026-083",
    location: "فرع شارع الجيش",
    scope: "العناية بالبشرة والفيتامينات",
    countedItems: 220,
    totalItems: 220,
    varianceUnits: -1,
    assignee: "د. سارة المنشاوي",
    status: "pending_review",
    date: "2026-12-26",
  },
  {
    id: "cnt-3",
    code: "CNT-2026-081",
    location: "المخزن المركزي — السويس",
    scope: "جرد شهري شامل",
    countedItems: 1482,
    totalItems: 1482,
    varianceUnits: 0,
    assignee: "د. كريم عبد الله",
    status: "approved",
    date: "2026-12-20",
  },
];
