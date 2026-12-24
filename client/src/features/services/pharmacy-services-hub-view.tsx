"use client";

import { useLocale } from "next-intl";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { QuickServicesSection } from "@/components/home/quick-services-section";
import { InsurancePartnersSection } from "@/components/home/insurance-partners-section";
import type { Locale } from "@/types/domain";

export function PharmacyServicesHubView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";

  return (
    <>
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-330 px-4 pt-6 pb-2 sm:px-8 lg:pt-8">
          <PageBreadcrumb
            items={[
              { label: isAr ? "الرئيسية" : "Home", href: "/" },
              { label: isAr ? "خدمات الصيدلية" : "Pharmacy Services" },
            ]}
          />
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
              {isAr ? "خدمات الصيدلية" : "Pharmacy Services"}
            </h1>
            <p className="max-w-2xl text-sm leading-5.5 text-muted-foreground">
              {isAr
                ? "اختر الخدمة المناسبة لطلبك: رفع صورة الروشتة الطبية أو إرسال بيانات ومستندات التأمين الطبي للمراجعة."
                : "Choose the service that fits your order: upload a medical prescription or submit your insurance documents for review."}
            </p>
          </div>
        </div>
      </div>

      <QuickServicesSection />
      <InsurancePartnersSection />
    </>
  );
}
