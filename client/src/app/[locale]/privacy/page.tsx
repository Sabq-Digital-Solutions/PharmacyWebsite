import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { LegalDocView } from "@/features/support/support-views";

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageShell>
      <LegalDocView
        titleAr="سياسة الخصوصية"
        titleEn="Privacy Policy"
        subtitleAr="نلتزم في صيدليات آل عمران بحماية خصوصية بياناتك الشخصية ومستنداتك الطبية."
        subtitleEn="At Al-Omran Pharmacies, we are committed to protecting your personal data and medical documents."
        sections={[
          {
            headingAr: "1. البيانات التي يتم جمعها",
            headingEn: "1. Data We Collect",
            bodyAr:
              "نجمع البيانات الأساسية اللازمة لإتمام طلباتك وتوصيلها داخل مدينة السويس، مثل الاسم ورقم الموبايل وعنوان التوصيل، بالإضافة إلى صور الروشتات أو بطاقات التأمين عند استخدامك للخدمات الرقمية.",
            bodyEn:
              "We collect essential information needed to fulfill and deliver your orders inside Suez City, including name, mobile number, delivery address, plus prescription or insurance card photos when using digital services.",
          },
          {
            headingAr: "2. سرية المستندات الطبية",
            headingEn: "2. Confidentiality of Medical Documents",
            bodyAr:
              "تُستخدم صور الروشتات وبطاقات التأمين الطبي حصريًا لغرض المراجعة الصيدلانية وتجهيز الطلبات، ولا تتم مشاركتها مع أي أطراف غير مخولة.",
            bodyEn:
              "Prescription and medical insurance photos are used exclusively for pharmacist review and order preparation, and are never shared with unauthorized parties.",
          },
          {
            headingAr: "3. حقوق المستخدم",
            headingEn: "3. User Rights",
            bodyAr:
              "يمكنك مراجعة بيانات حسابك وعناوينك المحفوظة وتحديثها في أي وقت من خلال صفحة «حسابي».",
            bodyEn:
              "You may review and update your account details and saved addresses at any time from the My Account page.",
          },
        ]}
      />
    </PageShell>
  );
}
