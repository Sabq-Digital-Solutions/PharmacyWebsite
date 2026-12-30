export const OFFERS_PATH = "/admin/offers";

export interface PromoOfferRecord {
  id: string;
  code: string;
  title: string;
  discountLabel: string;
  channel: "web_only" | "web_and_pos";
  channelLabel: string;
  usageCount: number;
  usageLimit: number | null;
  status: "active" | "expiring" | "scheduled" | "pending_approval" | "draft" | "expired";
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
