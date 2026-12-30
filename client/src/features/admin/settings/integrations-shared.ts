export const SETTINGS_PATH = "/admin/settings";

export type IntegrationConfig = { environment: string; endpoint: string };

export const INTEGRATIONS = [
  {
    id: "pos",
    name: { ar: "أنظمة نقاط البيع الخارجية (POS)", en: "External POS Systems" },
    desc: {
      ar: "مزامنة مبيعات ومرتجعات الفروع (فرع الجيش متصل • 3 فروع قيد التهيئة).",
      en: "Branch POS sales & returns sync.",
    },
    status: { ar: "متصل جزئياً", en: "Partially Connected" },
    variant: "info",
  },
  {
    id: "insurance",
    name: { ar: "التأمين الطبي والتعاقدات", en: "Medical Insurance Providers" },
    desc: {
      ar: "أكسا، ميتلايف، نيكست كير، وتعاقدات شركات البترول بالسويس (مراجعة يدوية).",
      en: "Manual CS review workflow.",
    },
    status: { ar: "مراجعة يدوية", en: "Manual Workflow" },
    variant: "warning",
  },
  {
    id: "sms",
    name: { ar: "بوابة الرسائل القصيرة (SMS / OTP)", en: "SMS / OTP Gateway" },
    desc: {
      ar: "إرسال أكواد التحقق وتتبع الطلبات للعملاء والموظفين.",
      en: "Verification OTP & order updates.",
    },
    status: { ar: "قيد التهيئة", en: "Pending Setup" },
    variant: "secondary",
  },
  {
    id: "payment",
    name: { ar: "بوابة الدفع الإلكتروني", en: "Online Payment Gateway" },
    desc: {
      ar: "تحصيل بطاقات Visa وMastercard بالعملة المصرية (EGP).",
      en: "Visa / Mastercard processing in EGP.",
    },
    status: { ar: "قيد التهيئة", en: "Pending Setup" },
    variant: "secondary",
  },
] as const;
