export const NOTIFICATIONS_PATH = "/admin/notifications";

export interface NotifRule {
  id: string;
  name: string;
  trigger: string;
  roles: string;
  channel: string;
  priority: "urgent" | "high" | "normal";
  enabled: boolean;
  templateId?: string;
}

export interface NotifTemplate {
  id: string;
  key: string;
  title: string;
  channel: string;
  subject: string;
  body: string;
}

export const INITIAL_RULES: NotifRule[] = [
  {
    id: "r-1",
    name: "تنبيه طلبات الوصفات الطبية (Rx)",
    trigger: "عند تسجيل طلب يحتوي على دواء بوصفة طبية",
    roles: "Pharmacist, Manager, Owner",
    channel: "لوحة التحكم الداخلية",
    priority: "urgent",
    enabled: true,
  },
  {
    id: "r-2",
    name: "تنبيه مطالبات التأمين الجديدة",
    trigger: "عند رفع بطاقة تأمين ومستندات جديدة",
    roles: "Customer Service, Manager, Owner",
    channel: "لوحة التحكم الداخلية",
    priority: "high",
    enabled: true,
  },
  {
    id: "r-3",
    name: "فشل مزامنة أنظمة نقاط البيع (POS)",
    trigger: "عند انتهاء مهلة API أو وجود سجلات فاشلة",
    roles: "Manager, Owner",
    channel: "لوحة التحكم الداخلية",
    priority: "urgent",
    enabled: true,
  },
  {
    id: "r-4",
    name: "انخفاض المخزون تحت الحد الأدنى",
    trigger: "عند وصول الكمية المتاحة لأقل من الحد الأدنى التشغيلي",
    roles: "Inventory Staff, Manager",
    channel: "لوحة التحكم الداخلية",
    priority: "high",
    enabled: true,
  },
  {
    id: "r-5",
    name: "تعارض العروض والكوبونات",
    trigger: "عند تداخل فترتين ترويجيتين لنفس التصنيف",
    roles: "Owner",
    channel: "لوحة التحكم الداخلية",
    priority: "normal",
    enabled: true,
  },
];

export const INITIAL_TEMPLATES: NotifTemplate[] = [
  {
    id: "tpl-1",
    key: "rx_review_alert",
    title: "تنبيه مراجعة روشتة للصيدلي",
    channel: "إشعار داخلي",
    subject: "طلب روشتة جديد #{{order_number}}",
    body: "يرجى مراجعة الوصفة الطبية المرفوعة للطلب #{{order_number}} في فرع {{branch_name}} قبل بدء التجهيز.",
  },
  {
    id: "tpl-2",
    key: "insurance_review_alert",
    title: "تنبيه مراجعة مطالبة تأمين طبي",
    channel: "إشعار داخلي",
    subject: "مطالبة تأمين {{claim_ref}} — {{provider}}",
    body: "وردت مطالبة تأمين جديدة لعميل {{customer_name}} ببطاقة رقم {{card_number}} وتتطلب المراجعة اليدوية.",
  },
  {
    id: "tpl-3",
    key: "pos_sync_failure",
    title: "تنبيه تعثر مزامنة POS",
    channel: "إشعار داخلي",
    subject: "فشل مزامنة POS — {{branch_name}}",
    body: "تعثر استيراد الدفعة {{batch_code}} بسبب {{error_reason}}. يرجى التحقق من سجل الأخطاء.",
  },
];
