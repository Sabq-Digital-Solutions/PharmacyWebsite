export const OFFERS_PATH = "/admin/offers";

export interface OfferRules {
  discountType: "percentage" | "fixed" | "free_delivery" | "bogo";
  value: number;
  cap: number | null;
  perCustomer: number;
  priority: number;
  stacking: "none" | "stackable";
  startsAt: string;
  endsAt: string;
  web: boolean;
  pos: boolean;
}

export interface OfferEvent {
  at: string;
  actor: string;
  action: string;
  detail: string;
}

export interface PromoOfferRecord {
  rules?: OfferRules;
  /** Product ids removed from the offer by hand. */
  excluded?: string[];
  history?: OfferEvent[];
  id: string;
  code: string;
  title: string;
  discountLabel: string;
  channel: "web_only" | "web_and_pos";
  channelLabel: string;
  usageCount: number;
  usageLimit: number | null;
  status: "active" | "expiring" | "scheduled" | "pending_approval" | "draft" | "expired" | "paused";
  statusLabel: string;
  validRange: string;
  category: string;
  minOrder: number;
  discountedTotal: number;
  ordersValue: number;
}

export const INITIAL_OFFERS: PromoOfferRecord[] = [
  {
    id: "off-1",
    code: "OFF-2026-014",
    title: "خصم العناية بالبشرة الشتوي",
    discountLabel: "15% (حد 200 EGP)",
    channel: "web_and_pos",
    channelLabel: "الموقع + POS الجيش",
    usageCount: 418,
    usageLimit: 1000,
    status: "active",
    statusLabel: "نشط",
    validRange: "2026-12-15 → 2027-01-15",
    category: "العناية بالبشرة",
    minOrder: 250,
    discountedTotal: 19840,
    ordersValue: 164200,
  },
  {
    id: "off-2",
    code: "WELCOME100",
    title: "كوبون أول طلب للعملاء الجدد",
    discountLabel: "100 EGP ثابت",
    channel: "web_only",
    channelLabel: "الموقع فقط",
    usageCount: 284,
    usageLimit: 500,
    status: "active",
    statusLabel: "نشط",
    validRange: "2026-11-01 → 2027-03-31",
    category: "كل المنتجات غير Rx",
    minOrder: 400,
    discountedTotal: 14200,
    ordersValue: 118500,
  },
  {
    id: "off-3",
    code: "OFF-2026-019",
    title: "شحن مجاني لطلبات السويس",
    discountLabel: "توصيل مجاني (> 450 EGP)",
    channel: "web_only",
    channelLabel: "الموقع فقط",
    usageCount: 612,
    usageLimit: null,
    status: "expiring",
    statusLabel: "ينتهي خلال 4 أيام",
    validRange: "2026-12-01 → 2026-12-31",
    category: "كل الطلبات (السويس)",
    minOrder: 450,
    discountedTotal: 9180,
    ordersValue: 96400,
  },
  {
    id: "off-4",
    code: "OFF-2026-022",
    title: "باقة الفيتامينات والمكملات 2+1",
    discountLabel: "اشترِ 2 واحصل على 1",
    channel: "web_and_pos",
    channelLabel: "الموقع + POS الجيش",
    usageCount: 0,
    usageLimit: 300,
    status: "scheduled",
    statusLabel: "مجدول (01 يناير)",
    validRange: "2027-01-01 → 2027-01-31",
    category: "الفيتامينات والمكملات",
    minOrder: 0,
    discountedTotal: 0,
    ordersValue: 0,
  },
  {
    id: "off-5",
    code: "OFF-2026-025",
    title: "حملة مستلزمات الأطفال الشهرية",
    discountLabel: "20% (حد 300 EGP)",
    channel: "web_only",
    channelLabel: "الموقع فقط",
    usageCount: 0,
    usageLimit: 400,
    status: "pending_approval",
    statusLabel: "بانتظار الاعتماد",
    validRange: "2027-01-05 → 2027-02-05",
    category: "الأم والطفل",
    minOrder: 300,
    discountedTotal: 0,
    ordersValue: 0,
  },
];

/** Rules as saved on the offer, or read from the summary fields of older records. */
export function offerRules(offer: PromoOfferRecord): OfferRules {
  if (offer.rules) return offer.rules;
  const label = offer.discountLabel;
  const discountType: OfferRules["discountType"] = label.includes("%")
    ? "percentage"
    : label.includes("توصيل")
      ? "free_delivery"
      : label.includes("اشتر")
        ? "bogo"
        : "fixed";
  const [from, to] = offer.validRange.split(" → ");
  const cap = label.match(/حد (\d+)/);
  return {
    discountType,
    value: parseInt(label, 10) || 0,
    cap: cap ? Number(cap[1]) : null,
    perCustomer: 2,
    priority: 1,
    stacking: "none",
    startsAt: `${from}T00:00`,
    endsAt: `${to ?? from}T23:59`,
    web: true,
    pos: offer.channel === "web_and_pos",
  };
}

export const REDEMPTION_LOGS = [
  {
    id: "red-1",
    timestamp: "2026-12-27 16:42",
    code: "WINTER15",
    customer: "أحمد م*** (010****4821)",
    ref: "طلب موقع #ORD-88412",
    channel: "الموقع",
    discount: "120.00 EGP",
    status: "redeemed" as const,
    statusLabel: "تم الاسترداد",
  },
  {
    id: "red-2",
    timestamp: "2026-12-27 16:18",
    code: "SUZ-POS-50",
    customer: "عميل فرع (012****9910)",
    ref: "POS شارع الجيش #INV-4410",
    channel: "POS",
    discount: "50.00 EGP",
    status: "redeemed" as const,
    statusLabel: "تم الاسترداد",
  },
  {
    id: "red-3",
    timestamp: "2026-12-27 15:55",
    code: "WELCOME100",
    customer: "سارة ع*** (011****3304)",
    ref: "طلب موقع #ORD-88405",
    channel: "الموقع",
    discount: "0.00 EGP",
    status: "rejected" as const,
    statusLabel: "مرفوض: مستخدم مسبقاً",
  },
  {
    id: "red-4",
    timestamp: "2026-12-27 14:22",
    code: "OFF-2026-019",
    customer: "محمود س*** (010****7129)",
    ref: "طلب موقع #ORD-88392",
    channel: "الموقع",
    discount: "25.00 EGP",
    status: "redeemed" as const,
    statusLabel: "تم الاسترداد",
  },
  {
    id: "red-5",
    timestamp: "2026-12-27 13:10",
    code: "VIP15",
    customer: "هند ط*** (015****2041)",
    ref: "طلب موقع #ORD-88380",
    channel: "الموقع",
    discount: "0.00 EGP",
    status: "rejected" as const,
    statusLabel: "مرفوض: تعارض مع عرض الشتاء",
  },
];
