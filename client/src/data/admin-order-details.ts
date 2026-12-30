/** Static demo details for the seeded dashboard orders (Figma 42:23399..42:24416). */
export interface AdminOrderLine {
  name: string;
  barcode: string;
  image?: string;
  rx: boolean;
  qty: number;
  price: number;
  /** Set when the line comes from another branch through a stock transfer. */
  sourceBranch?: string;
  transferRef?: string;
}

export interface AdminOrderDetail {
  address: string;
  instructions: string;
  customerNote: string;
  deliveryFee: number;
  discount: number;
  lines: AdminOrderLine[];
  rxFiles: { name: string; uploadedAt: string }[];
  insurance?: { beneficiary: string; expiresAt: string; coveragePercent: number; cardFile: string };
}

const panadol = { name: "بنادول إكسترا 24 قرص", barcode: "6221004501123", image: "/images/product-amoun-24.webp", rx: false, price: 65 };
const ventolin = { name: "بخاخ فينتولين 100 مكجم", barcode: "6221004509981", image: "/images/product-inhaler.webp", rx: true, price: 145 };
const vitaminD = { name: "فيتامين د3 5000 وحدة دولية", barcode: "6223001122334", image: "/images/product-eva-d3.webp", rx: false, price: 185 };
const lotion = { name: "لوشن مرطب للأطفال 300 مل", barcode: "6224009911022", image: "/images/product-mustela-150.webp", rx: false, price: 210 };
const augmentin = { name: "أوجمنتين 1 جم 14 قرص", barcode: "6223000412098", image: "/images/product-pharco.webp", rx: true, price: 135 };
const vitaminC = { name: "فيتامين سي 1000 مجم فوار", barcode: "6223000555017", rx: false, price: 60 };
const handCream = { name: "كريم مرطب لليدين 75 مل", barcode: "6223000555024", rx: false, price: 70 };
const shampoo = { name: "شامبو أطفال 400 مل", barcode: "6223000555031", rx: false, price: 140 };

export const ADMIN_ORDER_DETAILS: Record<string, AdminOrderDetail> = {
  "ao-1": {
    address: "شارع أحمد عرابي، عمارة 8، الدور 3، شقة 6",
    instructions: "الاتصال قبل الوصول بـ 10 دقائق",
    customerNote: "يرجى إرفاق فاتورة مطبوعة داخل العبوة",
    deliveryFee: 20,
    discount: 5,
    lines: [{ ...augmentin, qty: 1 }, { ...ventolin, qty: 1 }, { ...panadol, qty: 2 }],
    rxFiles: [
      { name: "RX-IMG-01.jpg", uploadedAt: "13:58" },
      { name: "RX-IMG-02.jpg", uploadedAt: "13:59" },
    ],
  },
  "ao-2": {
    address: "مدينة فيصل، بلوك 14، عمارة 3، شقة 9",
    instructions: "التسليم بعد الساعة 6 مساءً",
    customerNote: "لا توجد ملاحظات",
    deliveryFee: 20,
    discount: 60,
    lines: [{ ...vitaminD, qty: 1 }, { ...augmentin, qty: 2 }, { ...panadol, qty: 1 }, { ...lotion, qty: 1 }],
    rxFiles: [{ name: "RX-IMG-03.jpg", uploadedAt: "13:41" }],
    insurance: { beneficiary: "سلمى طارق حسن", expiresAt: "2027-06-30", coveragePercent: 80, cardFile: "INS-CARD-9420.jpg" },
  },
  "ao-3": {
    address: "شارع الجيش، برج النور، الدور 4، شقة 12",
    instructions: "الاتصال قبل الوصول بـ 10 دقائق",
    customerNote: "لا توجد ملاحظات",
    deliveryFee: 20,
    discount: 0,
    lines: [
      { ...panadol, qty: 1 },
      { ...vitaminD, qty: 1, sourceBranch: "فرع حي الأربعين", transferRef: "TRF-2026-441" },
      { ...vitaminC, qty: 1 },
      { ...handCream, qty: 1 },
      { ...shampoo, qty: 1 },
    ],
    rxFiles: [],
  },
  "ao-4": {
    address: "حي الأربعين، شارع النصر، عمارة 21، شقة 4",
    instructions: "لا توجد تعليمات",
    customerNote: "لا توجد ملاحظات",
    deliveryFee: 20,
    discount: 20,
    lines: [{ ...panadol, qty: 1 }, { ...vitaminD, qty: 1 }],
    rxFiles: [],
  },
  "ao-5": {
    address: "حي السويس، شارع صلاح الدين، عمارة 5، شقة 2",
    instructions: "الدفع نقداً عند الاستلام",
    customerNote: "لا توجد ملاحظات",
    deliveryFee: 20,
    discount: 20,
    lines: [{ ...panadol, qty: 1 }, { ...vitaminC, qty: 2 }],
    rxFiles: [],
  },
  "ao-6": {
    address: "مدينة فيصل، شارع المحافظة، عمارة 11، شقة 7",
    instructions: "لا توجد تعليمات",
    customerNote: "لا توجد ملاحظات",
    deliveryFee: 20,
    discount: 25,
    lines: [{ ...lotion, qty: 1 }, { ...panadol, qty: 1 }, { ...vitaminC, qty: 2 }],
    rxFiles: [],
  },
};
