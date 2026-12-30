import { Badge } from "@/components/ui/badge";
import type { AdminOrderStatus } from "@/types/admin";

const STATUS: Record<
  AdminOrderStatus,
  { variant: "warning" | "info" | "accent" | "secondary" | "success" | "destructive" | "outline"; ar: string; en: string }
> = {
  new: { variant: "outline", ar: "جديد", en: "New" },
  pending_pharmacist: { variant: "warning", ar: "بانتظار مراجعة الصيدلي", en: "Pharmacist Review" },
  pending_insurance: { variant: "info", ar: "بانتظار مراجعة التأمين", en: "Insurance Review" },
  allocating: { variant: "outline", ar: "قيد التخصيص", en: "Allocating" },
  consolidating: { variant: "accent", ar: "قيد التجميع بين الفروع", en: "Consolidating" },
  preparing: { variant: "secondary", ar: "قيد التجهيز", en: "Preparing" },
  out_for_delivery: { variant: "info", ar: "قيد التوصيل", en: "Out for Delivery" },
  delivered: { variant: "success", ar: "مكتمل", en: "Delivered" },
  cancelled: { variant: "destructive", ar: "ملغى", en: "Cancelled" },
  returned: { variant: "outline", ar: "مرتجع", en: "Returned" },
};

export function OrderStatusBadge({ status, isAr }: { status: AdminOrderStatus; isAr: boolean }) {
  const { variant, ar, en } = STATUS[status];
  return <Badge variant={variant}>{isAr ? ar : en}</Badge>;
}
