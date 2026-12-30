"use client";

import { useLocale } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { AdminProductDispensing, AdminProductStatus } from "@/types/admin";

export const PRODUCTS_PATH = "/admin/products";
export const DEFAULT_PRODUCT_IMAGE = "/images/product-amoun-24.webp";

export const SUBCATEGORIES: Record<string, string[]> = {
  "الأدوية": ["المضادات الحيوية", "المسكنات", "أدوية الجهاز التنفسي"],
  "العناية بالبشرة": ["مرطبات", "واقي الشمس", "غسول الوجه"],
  "الفيتامينات والمكملات": ["فيتامينات", "مكملات غذائية"],
  "الأم والطفل": ["حليب الأطفال", "الحفاضات"],
  "العناية بالشعر": ["شامبو", "علاج التساقط"],
  "الأجهزة الطبية": ["أجهزة الضغط", "أجهزة السكر"],
};

export const DISPENSING_LABELS: Record<AdminProductDispensing, { ar: string; en: string }> = {
  otc: { ar: "شراء مباشر (OTC)", en: "Direct purchase (OTC)" },
  rx_required: { ar: "يتطلب وصفة طبية (Rx)", en: "Prescription required (Rx)" },
  pharmacist_review: { ar: "يتطلب مراجعة صيدلي", en: "Pharmacist review" },
};

export const PRODUCT_STATUS_LABELS: Record<AdminProductStatus, { ar: string; en: string }> = {
  active: { ar: "نشط", en: "Active" },
  needs_review: { ar: "يحتاج مراجعة", en: "Needs review" },
  inactive: { ar: "غير نشط", en: "Inactive" },
};

export function DispensingBadge({ value }: { value: AdminProductDispensing }) {
  const isAr = useLocale() === "ar";
  const variant = (
    { otc: "success", rx_required: "destructive", pharmacist_review: "warning" } as const
  )[value];
  return <Badge variant={variant}>{DISPENSING_LABELS[value][isAr ? "ar" : "en"]}</Badge>;
}

export function ProductStatusBadge({ value }: { value: AdminProductStatus }) {
  const isAr = useLocale() === "ar";
  const variant = ({ active: "success", needs_review: "warning", inactive: "outline" } as const)[
    value
  ];
  return <Badge variant={variant}>{PRODUCT_STATUS_LABELS[value][isAr ? "ar" : "en"]}</Badge>;
}
