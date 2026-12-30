import type { AdminCustomer, AdminCustomerAddress } from "@/types/admin";

export const CUSTOMERS_PATH = "/admin/customers";

/** Seed customers carry only a district, so their default address is derived from it. */
export function getCustomerAddresses(customer: AdminCustomer): AdminCustomerAddress[] {
  return (
    customer.addresses ?? [
      {
        id: "default",
        label: "المنزل",
        recipient: customer.name,
        phone: customer.phone,
        district: customer.district,
        street: "برج الأندلس",
        building: "1",
        floor: "الدور 4، شقة 12",
        instructions: "",
        isDefault: true,
      },
    ]
  );
}

export interface FollowUpTask {
  id: string;
  customerName: string;
  customerPhone: string;
  reason: string;
  channel: string;
  assignee: string;
  dueLabel: string;
  status: "open" | "in_progress" | "done";
  priority: "high" | "normal";
}

export const INITIAL_FOLLOWUPS: FollowUpTask[] = [
  {
    id: "FU-201",
    customerName: "أحمد عبد الله محمود",
    customerPhone: "01012345678",
    reason: "تأكيد عنوان التوصيل التفصيلي في حي فيصل — السويس",
    channel: "مكالمة هاتفية",
    assignee: "إيمان خالد",
    dueLabel: "اليوم • 03:00 م",
    status: "open",
    priority: "high",
  },
  {
    id: "FU-202",
    customerName: "منى السيد إبراهيم",
    customerPhone: "01223456789",
    reason: "طلب إعادة رفع صورة واضحة لوجه بطاقة التأمين (NextCare)",
    channel: "واتساب الصيدلية",
    assignee: "إيمان خالد",
    dueLabel: "اليوم • 04:30 م",
    status: "in_progress",
    priority: "high",
  },
  {
    id: "FU-203",
    customerName: "خالد محمد حسن (زائر)",
    customerPhone: "01198765432",
    reason: "مراجعة تطابق رقم الجوال مع حساب مسجل سابق قبل الربط",
    channel: "مراجعة داخلية",
    assignee: "د. سارة المنشاوي",
    dueLabel: "اليوم • 06:00 م",
    status: "open",
    priority: "normal",
  },
  {
    id: "FU-204",
    customerName: "سلمى طارق فؤاد",
    customerPhone: "01066554433",
    reason: "استفسار حول توفر بديل مكافئ لبخاخ الحساسية",
    channel: "مكالمة صيدلي",
    assignee: "د. محمد حسن",
    dueLabel: "أمس • مكتمل",
    status: "done",
    priority: "normal",
  },
];
