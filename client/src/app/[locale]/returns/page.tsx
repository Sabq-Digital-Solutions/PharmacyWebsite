import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { LegalDocView } from "@/features/support/support-views";

export default async function ReturnsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageShell>
      <LegalDocView
        breadcrumbAr="سياسة الاسترجاع"
        breadcrumbEn="Return Policy"
        titleAr="سياسة الاسترجاع والاستبدال"
        titleEn="Return & Exchange Policy"
        subtitleAr="حرصًا على سلامة المرضى وجودة المنتجات الدوائية، تطبق ضوابط واضحة للاسترجاع والاستبدال."
        subtitleEn="To protect patient safety and pharmaceutical quality, clear return and exchange guidelines apply."
        sections={[
          {
            headingAr: "1. فحص الطلب عند الاستلام",
            headingEn: "1. Inspecting Orders on Delivery",
            bodyAr:
              "يُنصح بمراجعة الأصناف المستلمة مع مندوب التوصيل للتأكد من سلامة العبوة ومطابقتها للطلب.",
            bodyEn:
              "We recommend inspecting received items with the delivery courier to confirm package integrity and accuracy.",
          },
          {
            headingAr: "2. ضوابط السلامة الدوائية",
            headingEn: "2. Pharmaceutical Safety Standards",
            bodyAr:
              "لا تخضع الأدوية المبردة أو المنتجات التي تم فتح غلافها الأصلي للاسترجاع حفاظًا على معايير التخزين والسلامة الصحية، باستثناء حالات الخطأ في الصرف أو التلف عند التسليم.",
            bodyEn:
              "Refrigerated medicines and opened products are not eligible for return to uphold storage and health safety standards, except in cases of dispensing error or delivery damage.",
          },
          {
            headingAr: "3. طلب المساعدة",
            headingEn: "3. Requesting Assistance",
            bodyAr: (
              <>
                في حال وجود أي مشكلة في الطلب المستلم، يرجى التواصل فورًا عبر صفحة{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-info underline underline-offset-4"
                >
                  تواصل معنا
                </Link>{" "}
                مع ذكر رقم الطلب.
              </>
            ),
            bodyEn: (
              <>
                If there is any issue with your delivered order, please reach out immediately via{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-info underline underline-offset-4"
                >
                  Contact Us
                </Link>{" "}
                with your order number.
              </>
            ),
          },
        ]}
      />
    </PageShell>
  );
}
