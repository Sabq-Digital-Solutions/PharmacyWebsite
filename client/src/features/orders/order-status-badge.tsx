import { Badge } from "@/components/ui/badge";
import type { Locale, OrderStatus } from "@/types/domain";

const STATUS_META: Record<
  OrderStatus,
  {
    variant: "info" | "warning" | "success" | "destructive" | "secondary" | "outline";
    ar: string;
    en: string;
  }
> = {
  pending_review: { variant: "warning", ar: "قيد مراجعة الصيدلية", en: "Pending Review" },
  approved: { variant: "info", ar: "تمت الموافقة", en: "Approved" },
  processing: { variant: "info", ar: "جاري التجهيز", en: "Processing" },
  out_for_delivery: { variant: "secondary", ar: "في الطريق إليك", en: "Out for Delivery" },
  delivered: { variant: "success", ar: "تم التوصيل", en: "Delivered" },
  cancelled: { variant: "outline", ar: "ملغي", en: "Cancelled" },
  rejected: { variant: "destructive", ar: "مرفوض", en: "Rejected" },
};

export function OrderStatusBadge({
  status,
  locale,
}: {
  status: OrderStatus;
  locale: Locale;
}) {
  const meta = STATUS_META[status];
  return <Badge variant={meta.variant}>{meta[locale]}</Badge>;
}
