import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { LegalDocView } from "@/features/support/support-views";

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageShell>
      <LegalDocView
        titleAr="الشروط والأحكام"
        titleEn="Terms & Conditions"
        subtitleAr="تنظم هذه الشروط استخدامك لموقع صيدليات آل عمران وخدماته الرقمية داخل مدينة السويس."
        subtitleEn="These terms govern your use of the Al-Omran Pharmacies website and digital services inside Suez City."
        sections={[
          {
            headingAr: "1. نطاق الخدمة والتوصيل",
            headingEn: "1. Service Scope & Delivery",
            bodyAr: "تقتصر خدمة التوصيل عبر الموقع على عناوين مدينة السويس فقط.",
            bodyEn: "Delivery through the website is limited to addresses inside Suez City only.",
          },
          {
            headingAr: "2. صرف الأدوية والروشتات",
            headingEn: "2. Medicines & Prescriptions",
            bodyAr:
              "الأدوية المصنفة كأدوية بوصفة طبية لا تُصرف إلا بعد إرفاق صورة روشتة صالحة ومراجعتها يدويًا من قبل الصيدلي المختص.",
            bodyEn:
              "Prescription-only medicines are dispensed only after uploading a valid prescription and manual review by a licensed pharmacist.",
          },
          {
            headingAr: "3. الدفع وإتمام الطلب",
            headingEn: "3. Payment & Order Completion",
            bodyAr:
              "تتوفر وسائل الدفع المعتمدة عبر الدفع عند الاستلام أو باستخدام بطاقة Visa.",
            bodyEn:
              "Approved payment methods include Cash on Delivery and Visa electronic cards.",
          },
        ]}
      />
    </PageShell>
  );
}
