"use client";

import {
  AlarmClock,
  Bell,
  CircleCheck,
  CircleHelp,
  FileText,
  Headset,
  ListChecks,
  Lock,
  LogIn,
  Package,
  RotateCcw,
  ShieldCheck,
  Truck,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useLocale } from "next-intl";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SEED_INSURANCE_PARTNERS } from "@/data/seed";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/types/domain";

interface ServiceCardProps {
  icon: LucideIcon;
  badge: string;
  needsLogin?: boolean;
  title: string;
  description: string;
  guideTitle: string;
  steps: string[];
  numbered?: boolean;
  footer: React.ReactNode;
}

function ServiceCard({ icon: Icon, badge, needsLogin, title, description, guideTitle, steps, numbered, footer }: ServiceCardProps) {
  return (
    <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
          <Icon className="size-5" />
        </span>
        <div className="flex flex-col items-start gap-1">
          <Badge variant={needsLogin ? "warning" : "info"}>
            {needsLogin ? <Lock /> : null}
            {badge}
          </Badge>
          <h2 className="text-lg font-bold text-primary lg:text-xl">{title}</h2>
        </div>
      </div>
      <p className="text-xs leading-5.5 text-muted-foreground sm:text-sm">{description}</p>

      <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-background p-4">
        <h3 className="flex items-center gap-2 text-sm font-bold text-primary">
          <ListChecks className="size-4" />
          {guideTitle}
        </h3>
        <ol className="flex flex-col gap-2 text-xs leading-5 text-muted-foreground">
          {steps.map((step, index) => (
            <li key={step} className="flex items-start gap-2">
              {numbered ? (
                <span className="flex size-4 shrink-0 items-center justify-center rounded-sm border border-info-border text-[10px] font-bold text-info">
                  {index + 1}
                </span>
              ) : (
                <CircleCheck className="size-4 shrink-0 text-success" />
              )}
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <Separator className="mt-auto" />
      <div className="flex flex-wrap items-center justify-between gap-3">{footer}</div>
    </Card>
  );
}

export function PharmacyServicesHubView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { status } = useSession();
  const partners = SEED_INSURANCE_PARTNERS.map((partner) => partner.name.en).join(", ");

  const shortcuts = [
    { href: "/services/prescription", icon: FileText, label: isAr ? "رفع الروشتة" : "Upload prescription" },
    { href: "/services/insurance", icon: ShieldCheck, label: isAr ? "طلب تأمين طبي" : "Insurance request" },
    { href: "/orders", icon: RotateCcw, label: isAr ? "إعادة طلب سابق" : "Reorder" },
    { href: "/account?tab=reminders", icon: AlarmClock, label: isAr ? "مواعيد الدواء" : "Medication reminders" },
  ];

  return (
    <>
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
          <PageBreadcrumb
            items={[
              { label: isAr ? "الرئيسية" : "Home", href: "/" },
              { label: isAr ? "خدمات الصيدلية" : "Pharmacy Services" },
            ]}
          />
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col items-start gap-3">
              <Badge variant="info">
                {isAr ? "رعاية صيدلانية رقمية متكاملة — السويس" : "Complete digital pharmacy care — Suez"}
              </Badge>
              <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
                {isAr ? "خدمات صيدليات آل عمران" : "Al-Omran Pharmacy Services"}
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                {isAr
                  ? "صمّمنا لك مجموعة من الخدمات الصيدلانية الرقمية لتسهيل صرف الروشتات الطبية، وتقديم طلبات التأمين الطبي، وإعادة طلب أدويتك السابقة، وتنظيم مواعيد جرعاتك اليومية بإشراف صيادلة مرخصين."
                  : "Digital pharmacy services to dispense prescriptions, file insurance requests, reorder past medicines and organize your daily doses, supervised by licensed pharmacists."}
              </p>
              <div className="flex flex-wrap gap-2">
                {shortcuts.map(({ href, icon: Icon, label }) => (
                  <Button key={href} asChild variant="outline" size="sm">
                    <Link href={href}>
                      <Icon />
                      {label}
                    </Link>
                  </Button>
                ))}
              </div>
            </div>

            <Card className="w-full shrink-0 gap-3 rounded-xl border border-border bg-background p-4 lg:w-80">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <ShieldCheck className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-primary">
                    {isAr ? "مراجعة صيدلانية متخصصة" : "Pharmacist review"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isAr ? "يوميًا من 9 صباحًا حتى 12 منتصف الليل" : "Daily, 9 AM to midnight"}
                  </p>
                </div>
              </div>
              <Separator />
              <dl className="grid grid-cols-2 gap-3">
                <div>
                  <dt className="text-[11px] text-muted-foreground">{isAr ? "دقيقة متوسط مراجعة الروشتة" : "Minutes average review"}</dt>
                  <dd className="text-lg font-bold text-primary">+15</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted-foreground">{isAr ? "خصوصية تامة للمستندات الطبية" : "Private medical documents"}</dt>
                  <dd className="text-lg font-bold text-primary">100%</dd>
                </div>
              </dl>
            </Card>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
          <ServiceCard
            icon={FileText}
            badge={isAr ? "متاح للجميع" : "Open to everyone"}
            title={isAr ? "1. رفع الروشتة الطبية" : "1. Upload a prescription"}
            description={
              isAr
                ? "صوّر روشتتك الطبية وارفعها مباشرة ليقوم الصيدلي المختص بمراجعتها والتأكد من توفر الأدوية والتركيزات المطلوبة وتوصيلها إليك داخل السويس."
                : "Photograph your prescription and upload it. A pharmacist reviews it, confirms availability and strengths, and delivers within Suez."
            }
            guideTitle={isAr ? "إرشادات رفع الروشتة" : "Upload guidelines"}
            steps={
              isAr
                ? [
                    "التقط صورة واضحة بإضاءة جيدة تُظهر اسم الدواء والتركيز وتاريخ الروشتة بالكامل.",
                    "الصيغ المدعومة للملفات: JPG, PNG, PDF بحد أقصى 5 ميجابايت.",
                    "يتواصل معك الصيدلي لتأكيد الأصناف المتوفرة أو البدائل المطابقة قبل الشحن.",
                  ]
                : [
                    "Take a clear, well-lit photo showing the medicine, strength and full date.",
                    "Supported files: JPG, PNG, PDF up to 5 MB.",
                    "A pharmacist calls to confirm items or equivalents before dispatch.",
                  ]
            }
            footer={
              <>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Truck className="size-4 text-info" />
                  {isAr ? "التوصيل داخل مدينة السويس فقط" : "Delivery inside Suez City only"}
                </span>
                <Button asChild>
                  <Link href="/services/prescription">
                    <Upload />
                    {isAr ? "ارفع الروشتة الآن" : "Upload now"}
                  </Link>
                </Button>
              </>
            }
          />

          <ServiceCard
            icon={ShieldCheck}
            badge={isAr ? "الشركات المتعاقدة" : "Contracted companies"}
            title={isAr ? "2. طلب تأمين طبي" : "2. Medical insurance request"}
            description={
              isAr
                ? `اصرف أدويتك من خلال شبكة شركات التأمين الطبي والتعاقدات المؤسسية المعتمدة لدينا (مثل ${partners}).`
                : `Dispense through our approved insurers and corporate contracts (${partners}).`
            }
            guideTitle={isAr ? "إرشادات طلب التأمين الطبي" : "Insurance guidelines"}
            steps={
              isAr
                ? [
                    "إرفاق صورة واضحة لكارنيه التأمين الطبي ساري المفعول (الوجه والظهر).",
                    "إرفاق صورة الروشتة الطبية أو نموذج الموافقة الطبية المعتمد من شركة التأمين.",
                    "يتم التحقق من نسبة التحمل والموافقة وإرسال الطلب لك عبر صيدلي التأمين المختص.",
                  ]
                : [
                    "Attach a clear photo of your valid insurance card (front and back).",
                    "Attach the prescription or the insurer's approval form.",
                    "Our insurance pharmacist checks your co-pay and approval, then contacts you.",
                  ]
            }
            footer={
              <>
                <span className="text-xs text-muted-foreground">
                  {isAr
                    ? `${SEED_INSURANCE_PARTNERS.length} شركات وهيئات معتمدة`
                    : `${SEED_INSURANCE_PARTNERS.length} approved organizations`}
                </span>
                <Button asChild>
                  <Link href="/services/insurance">
                    <ShieldCheck />
                    {isAr ? "تقديم طلب تأمين طبي" : "Submit insurance request"}
                  </Link>
                </Button>
              </>
            }
          />

          <ServiceCard
            icon={RotateCcw}
            needsLogin
            badge={isAr ? "يتطلب تسجيل الدخول" : "Sign-in required"}
            title={isAr ? "3. إعادة طلب سابق" : "3. Reorder"}
            description={
              isAr
                ? "وفّر وقتك عند تكرار صرف أدويتك الشهرية أو منتجاتك المعتادة: استعرض طلباتك السابقة وأعد طلبها من صفحة «طلباتي»."
                : "Save time on monthly medicines and usual products: review past orders and reorder from My Orders."
            }
            guideTitle={isAr ? "خطوات إعادة الطلب" : "How to reorder"}
            numbered
            steps={
              isAr
                ? [
                    "سجّل الدخول إلى حسابك للوصول الآمن إلى سجل مشترياتك وروشتاتك السابقة.",
                    "انتقل إلى صفحة طلباتي واختر الطلب الذي ترغب في تكراره.",
                    "اضغط على «إعادة الطلب» لإضافة الأصناف إلى السلة، مع إمكانية تعديل الكمية أو العنوان.",
                  ]
                : [
                    "Sign in to reach your purchase and prescription history.",
                    "Open My Orders and pick the order to repeat.",
                    "Press Reorder to add its items to the cart, then adjust quantity or address.",
                  ]
            }
            footer={
              <>
                {status === "authenticated" ? null : (
                  <Button asChild variant="outline">
                    <Link href="/auth/sign-in">
                      <LogIn />
                      {isAr ? "تسجيل الدخول" : "Sign in"}
                    </Link>
                  </Button>
                )}
                <Button asChild>
                  <Link href="/orders">
                    <Package />
                    {isAr ? "الانتقال إلى طلباتي" : "Go to My Orders"}
                  </Link>
                </Button>
              </>
            }
          />

          <ServiceCard
            icon={AlarmClock}
            needsLogin
            badge={isAr ? "يتطلب تسجيل الدخول" : "Sign-in required"}
            title={isAr ? "4. مواعيد الدواء والتنبيهات" : "4. Medication reminders"}
            description={
              isAr
                ? "لا تفوّت أي جرعة: سجّل الدخول إلى حسابك، وأضف اسم الدواء ومواعيد تناوله ليصلك تنبيه تلقائي في الوقت المحدد."
                : "Never miss a dose: sign in, add the medicine and its schedule, and get reminded on time."
            }
            guideTitle={isAr ? "كيف تعمل خدمة منبّه الدواء؟" : "How reminders work"}
            steps={
              isAr
                ? [
                    "تسجيل الدخول لحفظ جدول أدويتك بشكل شخصي وآمن على حسابك.",
                    "إدخال اسم الدواء، الجرعة، والوقت المحدد (يومي أو كل عدة ساعات).",
                    "إرسال تنبيه فوري إليك في الموعد المحدد عبر إشعارات الحساب.",
                  ]
                : [
                    "Sign in to keep your schedule private on your account.",
                    "Enter the medicine, dose and timing (daily or every few hours).",
                    "Get an account notification at the set time.",
                  ]
            }
            footer={
              <>
                <Button asChild variant="outline">
                  <Link href="/notifications">
                    <Bell />
                    {isAr ? "سجل التنبيهات" : "Notification history"}
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/account?tab=reminders">
                    <AlarmClock />
                    {isAr ? "إعداد مواعيد الدواء" : "Set up reminders"}
                  </Link>
                </Button>
              </>
            }
          />
        </div>

        <Card className="mt-5 grid gap-5 rounded-xl border border-border bg-card p-5 md:grid-cols-3">
          {[
            {
              icon: Lock,
              title: isAr ? "خصوصية بياناتك الطبية" : "Your medical privacy",
              text: isAr
                ? "تُحفظ الروشتات وبيانات التأمين ومواعيد الدواء بسرية تامة ولا يطلع عليها سوى الصيدلي المختص."
                : "Prescriptions, insurance data and schedules stay confidential to the assigned pharmacist.",
            },
            {
              icon: Headset,
              title: isAr ? "استشارة صيدلانية مباشرة" : "Talk to a pharmacist",
              text: isAr ? "لأي استفسار عن الجرعات أو التداخلات الدوائية" : "For dose or interaction questions",
              link: { href: "/contact", label: isAr ? "تواصل معنا" : "Contact us" },
            },
            {
              icon: CircleHelp,
              title: isAr ? "الأسئلة الشائعة" : "FAQ",
              text: isAr ? "تعرف على شروط الصرف والتغطية التأمينية والتوصيل" : "Dispensing, coverage and delivery terms",
              link: { href: "/faq", label: isAr ? "اقرأ الأسئلة الشائعة" : "Read the FAQ" },
            },
          ].map(({ icon: Icon, title, text, link }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon className="size-5 shrink-0 text-info" />
              <div className="flex flex-col items-start gap-1">
                <h2 className="text-sm font-bold text-primary">{title}</h2>
                <p className="text-xs leading-5 text-muted-foreground">{text}</p>
                {link ? (
                  <Button asChild variant="link" size="xs" className="h-auto p-0">
                    <Link href={link.href}>{link.label}</Link>
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}
