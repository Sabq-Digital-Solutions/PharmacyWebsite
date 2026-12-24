"use client";

import { ChevronLeft, Clock, Headset } from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
                ? "اختر الخدمة الصيدلانية المناسبة لاحتياجك داخل مدينة السويس: رفع الروشتة، التأمين الطبي، تذكيرات الأدوية، أو التواصل المباشر."
                : "Choose the pharmacy service you need in Suez: prescription upload, medical insurance, medication reminders, or direct support."}
            </p>
          </div>
        </div>
      </div>

      {/* Primary Prescription & Insurance Cards */}
      <QuickServicesSection />

      {/* Additional Services matching Figma Mobile Pharmacy Services (1:47074) */}
      <section className="border-t border-border bg-background py-6 lg:py-8">
        <div className="mx-auto max-w-330 px-4 sm:px-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6">
            <Card className="justify-between gap-4 rounded-xl border border-border bg-card p-5 lg:p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Clock className="size-5" />
                </span>
                <div className="flex flex-col gap-1">
                  <h2 className="text-base leading-6 font-bold text-primary">
                    {isAr ? "تذكيرات الأدوية" : "Medication Reminders"}
                  </h2>
                  <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
                    {isAr
                      ? "نظّم مواعيد الجرعات اليومية وتابع جدول أدويتك من حسابك."
                      : "Organize daily dosage schedules and track your medications from your account."}
                  </p>
                </div>
              </div>
              <Button
                asChild
                variant="default"
                size="default"
                className="h-10.5 w-full justify-between px-4 font-semibold"
              >
                <Link href="/account?tab=reminders">
                  <span>{isAr ? "إدارة التذكيرات" : "Manage Reminders"}</span>
                  <ChevronLeft className="size-4 ltr:rotate-180" />
                </Link>
              </Button>
            </Card>

            <Card className="justify-between gap-4 rounded-xl border border-border bg-card p-5 lg:p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Headset className="size-5" />
                </span>
                <div className="flex flex-col gap-1">
                  <h2 className="text-base leading-6 font-bold text-primary">
                    {isAr ? "تواصل مع الصيدلية" : "Contact the Pharmacy"}
                  </h2>
                  <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
                    {isAr
                      ? "تحدث مع فريق صيدليات آل عمران للاستفسار عن الطلبات أو الخدمات."
                      : "Speak with Al-Omran Pharmacies team for any order or service inquiries."}
                  </p>
                </div>
              </div>
              <Button
                asChild
                variant="default"
                size="default"
                className="h-10.5 w-full justify-between px-4 font-semibold"
              >
                <Link href="/contact">
                  <span>{isAr ? "تواصل معنا" : "Contact Us"}</span>
                  <ChevronLeft className="size-4 ltr:rotate-180" />
                </Link>
              </Button>
            </Card>
          </div>
        </div>
      </section>

      <InsurancePartnersSection />
    </>
  );
}
