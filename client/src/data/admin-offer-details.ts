/** Static demo analytics for the seeded offers (Figma 42:54762..42:56083). */
export interface AdminOfferCodeRow {
  code: string;
  kind: "shared" | "single";
  used: number;
  limit: number;
  channel: string;
}

export interface AdminOfferDetail {
  /** Redemptions per channel; feeds the overview split. */
  channels: { label: string; count: number }[];
  codes: AdminOfferCodeRow[];
  /** Redemption codes that belong to this offer. */
  redemptionCodes: string[];
  daily: { day: string; count: number }[];
  rejectedPct: number;
  approvedBy?: string;
}

const week = (counts: number[]) => counts.map((count, index) => ({ day: `${21 + index} ديس`, count }));

export const ADMIN_OFFER_DETAILS: Record<string, AdminOfferDetail> = {
  "off-1": {
    channels: [
      { label: "الموقع الإلكتروني", count: 362 },
      { label: "POS فرع شارع الجيش", count: 56 },
    ],
    codes: [
      { code: "WINTER15", kind: "shared", used: 362, limit: 800, channel: "الموقع + POS الجيش" },
      { code: "SKIN-SUZ-001", kind: "single", used: 1, limit: 1, channel: "الموقع فقط" },
    ],
    redemptionCodes: ["WINTER15", "SKIN-SUZ-001"],
    daily: week([36, 44, 39, 58, 66, 52, 70]),
    rejectedPct: 6.4,
    approvedBy: "د. محمود عمران",
  },
  "off-2": {
    channels: [{ label: "الموقع الإلكتروني", count: 284 }],
    codes: [],
    redemptionCodes: ["WELCOME100"],
    daily: week([22, 31, 28, 35, 30, 41, 38]),
    rejectedPct: 4.1,
    approvedBy: "د. محمود عمران",
  },
  "off-3": {
    channels: [{ label: "الموقع الإلكتروني", count: 612 }],
    codes: [],
    redemptionCodes: ["OFF-2026-019"],
    daily: week([48, 55, 61, 57, 72, 80, 76]),
    rejectedPct: 2.3,
    approvedBy: "د. محمود عمران",
  },
};
