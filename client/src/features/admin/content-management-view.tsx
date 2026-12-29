"use client";

import * as React from "react";
import Image from "next/image";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  FileEdit,
  FileText,
  Globe,
  Grid2x2,
  History,
  Home,
  Image as ImageIcon,
  Info,
  LayoutGrid,
  List,
  Megaphone,
  Plus,
  Search,
  Star,
  Upload,
} from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AdminTabBar, type AdminTabOption } from "@/features/admin/admin-tab-bar";
import { useAdmin } from "@/features/admin/admin-context";
import type { Locale } from "@/types/domain";

type CmsSubTab =
  | "overview"
  | "homepage"
  | "banners"
  | "pages"
  | "media"
  | "publishing"
  | "audit";

interface BannerItem {
  id: string;
  title: string;
  position: string;
  linkedOffer: string;
  offerStatus: "active" | "expired" | "direct";
  period: string;
  status: "published" | "auto_paused" | "draft" | "scheduled";
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
}

interface HomepageSectionItem {
  id: string;
  name: string;
  slot: string;
  summary: string;
  status: "published" | "draft";
  updatedAt: string;
  editor: string;
}

interface StaticPageItem {
  id: string;
  title: string;
  slug: string;
  type: "static" | "faq" | "contact" | "policy";
  status: "published" | "scheduled" | "draft";
  seoTitle: string;
  seoDescription: string;
  body: string;
  updatedAt: string;
}

interface MediaAssetItem {
  id: string;
  filename: string;
  url: string;
  dimensions: string;
  size: string;
  alt: string;
  usedIn: string[];
  uploadedAt: string;
}

const INITIAL_BANNERS: BannerItem[] = [
  {
    id: "bn-1",
    title: "رعاية صحية متكاملة – السويس",
    position: "البانر الرئيسي (Hero)",
    linkedOffer: "رابط مباشر (/offers)",
    offerStatus: "direct",
    period: "دائم",
    status: "published",
    imageUrl: "/images/cms-media-4.webp",
    ctaLabel: "تصفح العروض",
    ctaHref: "/offers",
  },
  {
    id: "bn-2",
    title: "خصم 15% على فيتامينات الشتاء",
    position: "البانر الترويجي الأوسط",
    linkedOffer: "OFF-2026-014 (نشط)",
    offerStatus: "active",
    period: "2026-12-15 → 2027-01-15",
    status: "published",
    imageUrl: "/images/cms-media-3.webp",
    ctaLabel: "اطلب الآن",
    ctaHref: "/offers",
  },
  {
    id: "bn-3",
    title: "عروض العناية بالبشرة",
    position: "البانر الترويجي الأوسط",
    linkedOffer: "OFF-2026-008 (منتهي)",
    offerStatus: "expired",
    period: "2026-11-01 → 2026-12-01",
    status: "auto_paused",
    imageUrl: "/images/cms-media-1.webp",
    ctaLabel: "عرض المنتجات",
    ctaHref: "/categories",
  },
];

const INITIAL_SECTIONS: HomepageSectionItem[] = [
  {
    id: "sec-1",
    name: "الشريط الإعلاني العلوي",
    slot: "Top Announcement Bar",
    summary: "خدمة التوصيل داخل مدينة السويس — اطلب بالروشتة أو بالتأمين الطبي بسهولة.",
    status: "published",
    updatedAt: "2026-12-27 10:15",
    editor: "د. محمود عمران",
  },
  {
    id: "sec-2",
    name: "البانر الرئيسي – حملة العناية الشتوية",
    slot: "Hero Banner",
    summary: "صحتك واحتياجاتك اليومية في مكان واحد مع توصيل سريع داخل أحياء السويس.",
    status: "draft",
    updatedAt: "2026-12-27 14:20",
    editor: "د. محمود عمران",
  },
  {
    id: "sec-3",
    name: "قسم اطلب بالتأمين والروشتة",
    slot: "Quick Pharmacy Services",
    summary: "رفع الروشتة الطبية أو إرسال بيانات بطاقة التأمين الطبي للمراجعة الصيدلانية.",
    status: "published",
    updatedAt: "2026-12-26 11:05",
    editor: "أ. سارة نبيل",
  },
  {
    id: "sec-4",
    name: "المنتجات المميزة والأكثر طلباً",
    slot: "Featured Products (12)",
    summary: "اختيار وترتيب المنتجات المعروضة من الكتالوج المركزي في الصفحة الرئيسية.",
    status: "published",
    updatedAt: "2026-12-25 16:30",
    editor: "أ. سارة نبيل",
  },
  {
    id: "sec-5",
    name: "شركاء التأمين الطبي وتعاقدات السويس",
    slot: "Insurance Partners Strip",
    summary: "أكسا، نيكست كير، ميتلايف، صحة وان، النصر للبترول، والأنابيب للبترول.",
    status: "published",
    updatedAt: "2026-12-24 12:00",
    editor: "د. محمود عمران",
  },
];

const INITIAL_PAGES: StaticPageItem[] = [
  {
    id: "pg-1",
    title: "من نحن",
    slug: "/about",
    type: "static",
    status: "published",
    seoTitle: "عن صيدليات آل عمران — السويس",
    seoDescription: "",
    body: "تأسست صيدليات آل عمران في مدينة السويس لتقديم خدمات دوائية ورعاية صحية متكاملة عبر فروعنا والموقع الإلكتروني.",
    updatedAt: "2026-12-22 14:00",
  },
  {
    id: "pg-2",
    title: "الأسئلة الشائعة – توصيل فروع السويس",
    slug: "/faq",
    type: "faq",
    status: "published",
    seoTitle: "الأسئلة الشائعة | صيدليات آل عمران",
    seoDescription: "إجابات حول التوصيل داخل السويس، طلبات الروشتة، والتأمين الطبي.",
    body: "التوصيل متاح حالياً داخل مدينة السويس (الأربعين، فيصل، السويس، بورتوفيق، الملاحة) بشحنة واحدة مكتملة.",
    updatedAt: "2026-12-24 09:15",
  },
  {
    id: "pg-3",
    title: "تواصل معنا والفروع",
    slug: "/contact",
    type: "contact",
    status: "published",
    seoTitle: "تواصل مع صيدليات آل عمران السويس",
    seoDescription: "أرقام التواصل وعناوين فروع صيدليات آل عمران في السويس.",
    body: "الخط الساخن: 19011 • البريد: care@alomran-pharmacy.eg • شارع الجيش، السويس.",
    updatedAt: "2026-12-21 11:30",
  },
  {
    id: "pg-4",
    title: "سياسة الاستبدال والاسترجاع للأدوية",
    slug: "/returns",
    type: "policy",
    status: "scheduled",
    seoTitle: "سياسة الاستبدال والاسترجاع | صيدليات آل عمران",
    seoDescription: "ضوابط استبدال واسترجاع الأدوية ومستحضرات التجميل وفقاً لهيئة الدواء.",
    body: "تخضع الأدوية المبردة وأدوية الوصفات الطبية لسياسة عدم الاسترجاع بعد خروجها من الصيدلية حفاظاً على سلامة التخزين.",
    updatedAt: "2026-12-25 18:40",
  },
  {
    id: "pg-5",
    title: "الشروط والأحكام",
    slug: "/terms",
    type: "policy",
    status: "published",
    seoTitle: "الشروط والأحكام | صيدليات آل عمران",
    seoDescription: "الشروط المنظمة لاستخدام متجر صيدليات آل عمران الإلكتروني.",
    body: "باستخدامك للموقع توافق على مراجعة الصيدلي لجميع الطلبات المحتوية على أدوية بوصفة طبية.",
    updatedAt: "2026-12-18 10:00",
  },
  {
    id: "pg-6",
    title: "سياسة الخصوصية",
    slug: "/privacy",
    type: "policy",
    status: "published",
    seoTitle: "سياسة الخصوصية وحماية البيانات الطبية",
    seoDescription: "كيف نحمي بياناتك الشخصية وصور الروشتات والتأمين الطبي.",
    body: "تُحفظ صور الروشتات وبطاقات التأمين لأغراض التحقق الصيدلاني فقط ولا تتم مشاركتها مع أي طرف ثالث غير مخوّل.",
    updatedAt: "2026-12-18 10:00",
  },
];

const INITIAL_MEDIA: MediaAssetItem[] = [
  {
    id: "med-1",
    filename: "homepage_v1_hero.jpg",
    url: "/images/cms-media-4.webp",
    dimensions: "1440 × 804",
    size: "194 KB",
    alt: "صيدليات آل عمران — التصميم الداخلي",
    usedIn: ["البانر الرئيسي (Hero)", "صفحة من نحن"],
    uploadedAt: "2026-12-20",
  },
  {
    id: "med-2",
    filename: "homepage_v1_promo.jpg",
    url: "/images/cms-media-3.webp",
    dimensions: "1200 × 896",
    size: "170 KB",
    alt: "حملة فيتامينات الشتاء",
    usedIn: ["البانر الترويجي الأوسط (OFF-2026-014)"],
    uploadedAt: "2026-12-22",
  },
  {
    id: "med-3",
    filename: "rx_care_pharmacist.jpg",
    url: "/images/cms-media-2.webp",
    dimensions: "916 × 684",
    size: "118 KB",
    alt: "صيدلي يراجع الوصفة الطبية",
    usedIn: ["قسم اطلب بالروشتة والتأمين"],
    uploadedAt: "2026-12-24",
  },
  {
    id: "med-4",
    filename: "hero_pharmacy_editorial.jpg",
    url: "/images/cms-media-1.webp",
    dimensions: "916 × 684",
    size: "82 KB",
    alt: "مستحضرات العناية بالبشرة",
    usedIn: [],
    uploadedAt: "2026-12-26",
  },
];

const CMS_VERSIONS = [
  {
    ver: "v2.4",
    target: "البانر الرئيسي – حملة العناية الشتوية",
    author: "د. محمود عمران",
    date: "2026-12-27 14:20",
    note: "تحديث نص الخصم وربط الحملة بعرض OFF-2026-014",
    status: "مسودة غير منشورة",
  },
  {
    ver: "v2.3",
    target: "سياسة الاستبدال والاسترجاع للأدوية",
    author: "أ. سارة نبيل",
    date: "2026-12-25 18:40",
    note: "إضافة بند الأدوية المبردة — مجدول للنشر 2027-01-01",
    status: "مجدول",
  },
  {
    ver: "v2.2",
    target: "قسم اطلب بالتأمين – الصفحة الرئيسية",
    author: "أ. سارة نبيل",
    date: "2026-12-26 11:05",
    note: "إضافة شعارات تعاقدات البترول بالسويس",
    status: "منشور",
  },
];

export function AdminContentManagementView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { products, auditLog } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<CmsSubTab>("overview");
  const [banners, setBanners] = React.useState<BannerItem[]>(INITIAL_BANNERS);
  const [sections, setSections] =
    React.useState<HomepageSectionItem[]>(INITIAL_SECTIONS);
  const [pages, setPages] = React.useState<StaticPageItem[]>(INITIAL_PAGES);
  const [media, setMedia] = React.useState<MediaAssetItem[]>(INITIAL_MEDIA);

  // Featured products toggle state
  const [featuredIds, setFeaturedIds] = React.useState<string[]>(
    products.slice(0, 4).map((p) => p.id)
  );
  const [homepageSubMode, setHomepageSubMode] = React.useState<
    "sections" | "featured"
  >("sections");

  // Banners filters + Create/Edit/Preview modals
  const [bannerPosFilter, setBannerPosFilter] = React.useState("all");
  const [bannerStatusFilter, setBannerStatusFilter] = React.useState("all");
  const [bannerDialogOpen, setBannerDialogOpen] = React.useState(false);
  const [editingBanner, setEditingBanner] = React.useState<BannerItem | null>(
    null
  );
  const [previewBanner, setPreviewBanner] = React.useState<BannerItem | null>(
    null
  );
  const [bTitle, setBTitle] = React.useState("");
  const [bPos, setBPos] = React.useState("البانر الترويجي الأوسط");
  const [bOffer, setBOffer] = React.useState("OFF-2026-014 (نشط)");

  // Section Editor modal
  const [editingSection, setEditingSection] =
    React.useState<HomepageSectionItem | null>(null);
  const [secSummary, setSecSummary] = React.useState("");

  // Static Page + SEO Editor modal
  const [editingPage, setEditingPage] = React.useState<StaticPageItem | null>(
    null
  );
  const [pSeoTitle, setPSeoTitle] = React.useState("");
  const [pSeoDesc, setPSeoDesc] = React.useState("");
  const [pBody, setPBody] = React.useState("");

  // Media Library Grid/List + Details + Upload modal
  const [mediaView, setMediaView] = React.useState<"grid" | "list">("grid");
  const [mediaSearch, setMediaSearch] = React.useState("");
  const [selectedMedia, setSelectedMedia] =
    React.useState<MediaAssetItem | null>(null);
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [uploadName, setUploadName] = React.useState("winter_campaign_2027.webp");
  const [uploadAlt, setUploadAlt] = React.useState("بانر حملة الشتاء الطبية");

  // Version diff dialog
  const [diffOpen, setDiffOpen] = React.useState(false);

  const tabs: AdminTabOption<CmsSubTab>[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview", icon: LayoutGrid },
    {
      id: "homepage",
      label: isAr ? "الصفحة الرئيسية" : "Homepage",
      icon: Home,
    },
    {
      id: "banners",
      label: isAr ? "البنرات الترويجية" : "Banners",
      icon: Megaphone,
    },
    {
      id: "pages",
      label: isAr ? "الصفحات الثابتة" : "Static Pages",
      icon: FileText,
    },
    {
      id: "media",
      label: isAr ? "مكتبة الوسائط" : "Media Library",
      icon: ImageIcon,
    },
    {
      id: "publishing",
      label: isAr ? "النشر والجدولة" : "Publishing & Versions",
      icon: CalendarClock,
    },
    {
      id: "audit",
      label: isAr ? "سجل التدقيق" : "Audit Trail",
      icon: History,
    },
  ];

  const filteredBanners = React.useMemo(() => {
    return banners.filter((b) => {
      if (bannerPosFilter !== "all" && b.position !== bannerPosFilter)
        return false;
      if (bannerStatusFilter !== "all" && b.status !== bannerStatusFilter)
        return false;
      return true;
    });
  }, [banners, bannerPosFilter, bannerStatusFilter]);

  const filteredMedia = React.useMemo(() => {
    const q = mediaSearch.trim().toLowerCase();
    return media.filter(
      (m) =>
        !q ||
        m.filename.toLowerCase().includes(q) ||
        m.alt.toLowerCase().includes(q)
    );
  }, [media, mediaSearch]);

  const openCreateBanner = () => {
    setEditingBanner(null);
    setBTitle("");
    setBPos("البانر الترويجي الأوسط");
    setBOffer("OFF-2026-014 (نشط)");
    setBannerDialogOpen(true);
  };

  const openEditBanner = (b: BannerItem) => {
    setEditingBanner(b);
    setBTitle(b.title);
    setBPos(b.position);
    setBOffer(b.linkedOffer);
    setBannerDialogOpen(true);
  };

  const openEditPage = (pg: StaticPageItem) => {
    setEditingPage(pg);
    setPSeoTitle(pg.seoTitle);
    setPSeoDesc(pg.seoDescription);
    setPBody(pg.body);
  };

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching new_cms.png 1:1 */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {isAr ? "إدارة محتوى الموقع" : "Website Content Management"}
            </span>
          </div>
          <h1 className="text-2xl leading-8 font-bold text-primary">
            {isAr ? "إدارة محتوى الموقع" : "Website Content Management"}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "إدارة النصوص، البنرات الترويجية، المنتجات المميزة، والصفحات الثابتة الظاهرة على المتجر الإلكتروني مع المعاينة والتحكم في النشر."
              : "Manage storefront copy, promotional banners, featured products, static pages, SEO, and publishing."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="default"
            size="sm"
            className="h-9 gap-1.5 px-4 font-semibold"
            onClick={openCreateBanner}
          >
            <Plus className="size-4" />
            <span>{isAr ? "إضافة بانر جديد" : "Add New Banner"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => setUploadOpen(true)}
          >
            <Upload className="size-4" />
            <span>{isAr ? "رفع وسائط" : "Upload Media"}</span>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
          >
            <Link href="/">
              <Eye className="size-4" />
              <span>{isAr ? "معاينة الموقع" : "Preview Storefront"}</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Figma 7-Tab Underline Bar */}
      <AdminTabBar tabs={tabs} value={activeTab} onChange={setActiveTab} />

      {/* Info Banner matching new_cms.png */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-info-border bg-info-soft px-4 py-3 text-xs">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 size-4 shrink-0 text-info" />
          <p className="leading-5 text-primary">
            {isAr
              ? "هذه الوحدة مخصصة لإدارة المحتوى المعتمد للموقع فقط دون تغيير الهيكل العام. العروض والأسعار تُدار من "
              : "This module manages approved storefront content only. Offers and pricing are managed in "}
            <Link
              href="/admin/offers"
              className="font-bold text-info underline underline-offset-2"
            >
              {isAr ? "العروض والكوبونات" : "Offers & Coupons"}
            </Link>{" "}
            {isAr ? "و" : "and "}
            <Link
              href="/admin/products"
              className="font-bold text-info underline underline-offset-2"
            >
              {isAr ? "المنتجات" : "Products"}
            </Link>
            .
          </p>
        </div>
        <Badge variant="outline" className="shrink-0 bg-card text-muted-foreground">
          {isAr ? "آخر مزامنة: منذ 14 دقيقة" : "Last sync: 14m ago"}
        </Badge>
      </div>

      {/* TAB 1: CMS OVERVIEW (1:1 with new_cms.png) */}
      {activeTab === "overview" ? (
        <>
          {/* 5 KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[
              {
                label: isAr ? "أقسام الصفحة الرئيسية" : "Homepage Sections",
                val: isAr ? "8 أقسام" : "8 Sections",
                badge: isAr ? "7 منشورة • 1 مسودة" : "7 live • 1 draft",
                variant: "success" as const,
                icon: Home,
              },
              {
                label: isAr ? "البنرات النشطة حالياً" : "Active Banners",
                val: isAr ? "4 بنرات" : "4 Banners",
                badge: isAr ? "2 مجدولة قادمة" : "2 scheduled",
                variant: "info" as const,
                icon: Megaphone,
              },
              {
                label: isAr ? "الصفحات الثابتة" : "Static Pages",
                val: isAr ? "6 صفحات" : "6 Pages",
                badge: isAr ? "من نحن، الأسئلة، السياسات" : "About, FAQ, Policies",
                variant: "secondary" as const,
                icon: FileText,
              },
              {
                label: isAr ? "تعديلات بانتظار النشر" : "Pending Drafts",
                val: isAr ? "3 مسودات" : "3 Drafts",
                badge: isAr ? "معاينة غير منشورة" : "Unpublished preview",
                variant: "warning" as const,
                icon: FileEdit,
              },
              {
                label: isAr ? "ملفات مكتبة الوسائط" : "Media Files",
                val: isAr ? "48 ملفاً" : "48 Files",
                badge: isAr ? "18 مستخدمة في المحتوى" : "18 in use",
                variant: "secondary" as const,
                icon: ImageIcon,
              },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <Card
                  key={k.label}
                  className="justify-between gap-2 rounded-xl border border-border bg-card p-4"
                >
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{k.label}</span>
                    <Icon className="size-4 text-primary" />
                  </div>
                  <span className="text-xl font-bold text-primary">{k.val}</span>
                  <Badge variant={k.variant} className="w-fit text-[10px]">
                    {k.badge}
                  </Badge>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Main 8 Cols: Quick Content Hubs + Recent Edits Table */}
            <div className="flex flex-col gap-4 xl:col-span-8">
              <Card className="gap-4 rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-primary">
                    {isAr
                      ? "محاور إدارة المحتوى السريعة"
                      : "Quick Content Management Hubs"}
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {isAr
                      ? "مطابقة لهيكل المتجر المعتمد"
                      : "Aligned with Storefront Structure"}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    {
                      title: isAr ? "أقسام الصفحة الرئيسية" : "Homepage Sections",
                      desc: isAr
                        ? "تعديل نصوص الروشتة، التأمين، المزايا، وإظهار الأقسام."
                        : "Edit hero, Rx, insurance copy and visibility.",
                      badge: isAr ? "8 أقسام" : "8 sections",
                      variant: "success" as const,
                      icon: Home,
                      onClick: () => {
                        setHomepageSubMode("sections");
                        setActiveTab("homepage");
                      },
                    },
                    {
                      title: isAr ? "البنرات الترويجية" : "Promo Banners",
                      desc: isAr
                        ? "ربط البنرات بالعروض المعتمدة وجدولة الظهور."
                        : "Link banners to offers and schedule display.",
                      badge: isAr ? "4 نشطة" : "4 active",
                      variant: "info" as const,
                      icon: Megaphone,
                      onClick: () => setActiveTab("banners"),
                    },
                    {
                      title: isAr ? "المنتجات المميزة" : "Featured Products",
                      desc: isAr
                        ? "اختيار وترتيب المنتجات المعروضة من الكتالوج."
                        : "Curate featured catalog picks.",
                      badge: isAr ? "12 منتجاً" : "12 items",
                      variant: "info" as const,
                      icon: Star,
                      onClick: () => {
                        setHomepageSubMode("featured");
                        setActiveTab("homepage");
                      },
                    },
                    {
                      title: isAr
                        ? "الصفحات الثابتة والسياسات"
                        : "Static Pages & Policies",
                      desc: isAr
                        ? "من نحن، الأسئلة الشائعة، تواصل معنا، والسياسات."
                        : "About, FAQ, Contact, Returns & Privacy.",
                      badge: isAr ? "6 صفحات" : "6 pages",
                      variant: "secondary" as const,
                      icon: FileText,
                      onClick: () => setActiveTab("pages"),
                    },
                    {
                      title: isAr ? "بيانات السيو (SEO)" : "SEO Metadata",
                      desc: isAr
                        ? "العناوين الوصفية وبيانات المشاركة للصفحات."
                        : "Meta titles, descriptions & OpenGraph.",
                      badge: isAr ? "تنبيه 1" : "1 Alert",
                      variant: "warning" as const,
                      icon: Globe,
                      onClick: () => setActiveTab("pages"),
                    },
                    {
                      title: isAr ? "مكتبة الوسائط" : "Media Library",
                      desc: isAr
                        ? "إدارة الصور والبنرات والتحقق من أماكن استخدامها."
                        : "Manage images and verify active usage.",
                      badge: isAr ? "48 ملفاً" : "48 files",
                      variant: "secondary" as const,
                      icon: ImageIcon,
                      onClick: () => setActiveTab("media"),
                    },
                  ].map((hub) => {
                    const Icon = hub.icon;
                    return (
                      <Button
                        key={hub.title}
                        type="button"
                        variant="outline"
                        onClick={hub.onClick}
                        className="h-auto flex-col items-start gap-2.5 rounded-xl bg-background p-4 text-start whitespace-normal hover:border-info hover:bg-card"
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="flex size-8 items-center justify-center rounded-lg bg-secondary text-primary">
                            <Icon className="size-4" />
                          </span>
                          <Badge variant={hub.variant} className="text-[10px]">
                            {hub.badge}
                          </Badge>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-bold text-primary">
                            {hub.title}
                          </span>
                          <span className="text-[11px] leading-4 font-normal text-muted-foreground">
                            {hub.desc}
                          </span>
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </Card>

              <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                  <h2 className="text-base font-bold text-primary">
                    {isAr
                      ? "أحدث التعديلات وحالة النشر"
                      : "Recent Edits & Publish Status"}
                  </h2>
                  <Button
                    type="button"
                    variant="link"
                    size="xs"
                    className="text-info"
                    onClick={() => setActiveTab("audit")}
                  >
                    {isAr ? "عرض سجل التدقيق الكامل" : "Full Audit Trail"}
                  </Button>
                </div>
                <div className="overflow-x-auto">
                  <Table className="[&_td]:px-2 [&_td]:py-2.5 [&_td]:whitespace-normal [&_th]:px-2 [&_th]:whitespace-normal">
                    <TableHeader>
                      <TableRow>
                        <TableHead>{isAr ? "العنصر / الصفحة" : "Element / Page"}</TableHead>
                        <TableHead>{isAr ? "النوع" : "Type"}</TableHead>
                        <TableHead>{isAr ? "حالة النشر" : "Status"}</TableHead>
                        <TableHead>{isAr ? "آخر تعديل" : "Updated"}</TableHead>
                        <TableHead>{isAr ? "المعدّل" : "Editor"}</TableHead>
                        <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        {
                          title: "البانر الرئيسي – حملة العناية الشتوية",
                          type: "بانر رئيسي",
                          status: "مسودة غير منشورة",
                          variant: "warning" as const,
                          date: "2026-12-27 14:20",
                          editor: "د. محمود عمران",
                          cta: "معاينة",
                          action: () => setPreviewBanner(banners[1]),
                        },
                        {
                          title: "قسم اطلب بالتأمين – الصفحة الرئيسية",
                          type: "قسم رئيسي",
                          status: "منشور على الموقع",
                          variant: "success" as const,
                          date: "2026-12-26 11:05",
                          editor: "أ. سارة نبيل",
                          cta: "تعديل",
                          action: () => setActiveTab("homepage"),
                        },
                        {
                          title: "سياسة الاستبدال والاسترجاع للأدوية",
                          type: "صفحة سياسات",
                          status: "مجدول للنشر",
                          variant: "info" as const,
                          date: "2026-12-25 18:40",
                          editor: "د. محمود عمران",
                          cta: "مراجعة",
                          action: () => openEditPage(pages[3]),
                        },
                        {
                          title: "الأسئلة الشائعة – توصيل فروع السويس",
                          type: "أسئلة شائعة",
                          status: "منشور على الموقع",
                          variant: "success" as const,
                          date: "2026-12-24 09:15",
                          editor: "أ. سارة نبيل",
                          cta: "تعديل",
                          action: () => openEditPage(pages[1]),
                        },
                      ].map((row) => (
                        <TableRow key={row.title}>
                          <TableCell className="text-xs font-bold text-primary">
                            {row.title}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {row.type}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={row.variant}
                              className="h-auto py-0.5 text-center text-[10px] leading-3.5 whitespace-normal"
                            >
                              {row.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono text-[11px] text-muted-foreground">
                            {row.date}
                          </TableCell>
                          <TableCell className="text-xs">{row.editor}</TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="link"
                              size="xs"
                              className="h-auto p-0 font-semibold text-info"
                              onClick={row.action}
                            >
                              {row.cta}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            </div>

            {/* Sidebar 4 Cols: Linked Offers + Upcoming Schedule + SEO/Media Alerts */}
            <div className="flex flex-col gap-4 xl:col-span-4">
              <Card className="gap-3 rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-primary">
                    {isAr ? "الربط مع العروض النشطة" : "Linked Active Offers"}
                  </h2>
                  <Link
                    href="/admin/offers"
                    className="text-xs font-semibold text-info hover:underline"
                  >
                    {isAr ? "وحدة العروض" : "Offers Module"}
                  </Link>
                </div>
                <div className="flex flex-col gap-2.5 text-xs">
                  <div className="rounded-xl border border-border bg-background p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-primary">
                        {isAr ? "بانر فيتامينات الشتاء" : "Winter Vitamins Banner"}
                      </span>
                      <Badge variant="success">{isAr ? "العرض نشط" : "Active"}</Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {isAr
                        ? "مرتبط بالعرض: OFF-2026-014 (خصم 15%)"
                        : "Linked to OFF-2026-014 (15% off)"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-warning-border bg-warning-soft p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-primary">
                        {isAr ? "بانر منتجات العناية بالبشرة" : "Skincare Banner"}
                      </span>
                      <Badge variant="destructive">
                        {isAr ? "العرض منتهي" : "Expired"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {isAr
                        ? "العرض المرتبط OFF-2026-008 منتهي الصلاحية. تم إيقاف عرض البانر تلقائياً على الموقع."
                        : "Linked offer OFF-2026-008 expired. Banner auto-paused."}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="gap-3 rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-primary">
                    {isAr ? "جدول النشر القادم" : "Upcoming Publish Schedule"}
                  </h2>
                  <Button
                    type="button"
                    variant="link"
                    size="xs"
                    className="h-auto p-0 text-info"
                    onClick={() => setActiveTab("publishing")}
                  >
                    {isAr ? "إدارة الجدولة" : "Manage"}
                  </Button>
                </div>
                <div className="flex flex-col gap-2.5 text-xs">
                  <div className="border-s-2 border-info ps-3">
                    <p className="font-bold text-primary">
                      {isAr ? "بانر رأس السنة الطبية 2027" : "New Year 2027 Banner"}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      2026-12-31 • 00:00
                    </p>
                  </div>
                  <div className="border-s-2 border-info ps-3">
                    <p className="font-bold text-primary">
                      {isAr ? "تحديث سياسة الاسترجاع" : "Return Policy Update"}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      2027-01-01 • 09:00
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="gap-3 rounded-xl border border-border bg-card p-5">
                <h2 className="text-sm font-bold text-primary">
                  {isAr ? "تنبيهات السيو والوسائط" : "SEO & Media Alerts"}
                </h2>
                <div className="flex flex-col gap-2.5 text-xs">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                    <p className="text-muted-foreground">
                      {isAr
                        ? "صفحة من نحن تفتقر إلى وصف تعريفي (Meta Description) باللغة العربية."
                        : "About Us page is missing an Arabic Meta Description."}
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <ImageIcon className="mt-0.5 size-4 shrink-0 text-info" />
                    <p className="text-muted-foreground">
                      {isAr
                        ? "صورتان في مكتبة الوسائط غير مستخدمتين في أي صفحة حالياً."
                        : "2 media files are currently unused in any page."}
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </>
      ) : null}

      {/* TAB 2: HOMEPAGE SECTIONS & FEATURED PRODUCTS */}
      {activeTab === "homepage" ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={homepageSubMode === "sections" ? "default" : "outline"}
              onClick={() => setHomepageSubMode("sections")}
            >
              {isAr ? "أقسام الصفحة الرئيسية (8)" : "Homepage Sections"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={homepageSubMode === "featured" ? "default" : "outline"}
              onClick={() => setHomepageSubMode("featured")}
            >
              {isAr
                ? `المنتجات المميزة (${featuredIds.length})`
                : `Featured Products (${featuredIds.length})`}
            </Button>
          </div>

          {homepageSubMode === "sections" ? (
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{isAr ? "القسم" : "Section"}</TableHead>
                      <TableHead>{isAr ? "النص / الملخص" : "Summary"}</TableHead>
                      <TableHead>{isAr ? "آخر تحديث" : "Updated"}</TableHead>
                      <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                      <TableHead>{isAr ? "إجراءات" : "Actions"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sections.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>
                          <p className="text-xs font-bold text-primary">{s.name}</p>
                          <p className="font-mono text-[10px] text-muted-foreground">
                            {s.slot}
                          </p>
                        </TableCell>
                        <TableCell className="max-w-md text-xs text-muted-foreground">
                          {s.summary}
                        </TableCell>
                        <TableCell className="font-mono text-[11px] text-muted-foreground">
                          {s.updatedAt}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={
                                s.status === "published" ? "success" : "warning"
                              }
                            >
                              {s.status === "published"
                                ? isAr
                                  ? "منشور"
                                  : "Published"
                                : isAr
                                  ? "مسودة"
                                  : "Draft"}
                            </Badge>
                            <Switch
                              checked={s.status === "published"}
                              onCheckedChange={(checked) => {
                                setSections((prev) =>
                                  prev.map((x) =>
                                    x.id === s.id
                                      ? {
                                          ...x,
                                          status: checked ? "published" : "draft",
                                        }
                                      : x
                                  )
                                );
                                toast.success(
                                  isAr
                                    ? "تم تحديث حالة نشر القسم"
                                    : "Section publish state updated"
                                );
                              }}
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            className="gap-1"
                            onClick={() => {
                              setEditingSection(s);
                              setSecSummary(s.summary);
                            }}
                          >
                            <Edit3 className="size-3.5" />
                            <span>{isAr ? "تعديل" : "Edit"}</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          ) : (
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
              <div className="border-b border-border px-5 py-4">
                <h2 className="text-sm font-bold text-primary">
                  {isAr
                    ? "اختيار المنتجات المميزة في الصفحة الرئيسية"
                    : "Curate Homepage Featured Products"}
                </h2>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "المنتج" : "Product"}</TableHead>
                    <TableHead>{isAr ? "التصنيف" : "Category"}</TableHead>
                    <TableHead>{isAr ? "السعر" : "Price"}</TableHead>
                    <TableHead>{isAr ? "ظهور في الرئيسية" : "Featured"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((p) => {
                    const isFeatured = featuredIds.includes(p.id);
                    return (
                      <TableRow key={p.id}>
                        <TableCell className="text-xs font-bold text-primary">
                          {p.name}
                        </TableCell>
                        <TableCell className="text-xs">{p.category}</TableCell>
                        <TableCell className="font-mono text-xs font-bold">
                          {p.salePrice} EGP
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={isFeatured}
                            onCheckedChange={(checked) => {
                              setFeaturedIds((prev) =>
                                checked
                                  ? [...prev, p.id]
                                  : prev.filter((id) => id !== p.id)
                              );
                              toast.success(
                                isAr
                                  ? "تم تحديث قائمة المنتجات المميزة"
                                  : "Featured products updated"
                              );
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          )}
        </div>
      ) : null}

      {/* TAB 3: BANNERS DIRECTORY (1:1 with new_cms_banners.png) */}
      {activeTab === "banners" ? (
        <div className="flex flex-col gap-4">
          <Card className="flex-row flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
            <Select value={bannerPosFilter} onValueChange={setBannerPosFilter}>
              <SelectTrigger className="w-48 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isAr ? "كل المواضع" : "All Positions"}</SelectItem>
                <SelectItem value="البانر الرئيسي (Hero)">
                  {isAr ? "البانر الرئيسي (Hero)" : "Main Hero"}
                </SelectItem>
                <SelectItem value="البانر الترويجي الأوسط">
                  {isAr ? "البانر الترويجي الأوسط" : "Mid Promo Banner"}
                </SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={bannerStatusFilter}
              onValueChange={setBannerStatusFilter}
            >
              <SelectTrigger className="w-44 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isAr ? "كل الحالات" : "All Statuses"}</SelectItem>
                <SelectItem value="published">{isAr ? "منشور" : "Published"}</SelectItem>
                <SelectItem value="auto_paused">
                  {isAr ? "موقوف تلقائياً" : "Auto-Paused"}
                </SelectItem>
                <SelectItem value="draft">{isAr ? "مسودة" : "Draft"}</SelectItem>
              </SelectContent>
            </Select>
          </Card>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "المعاينة" : "Preview"}</TableHead>
                    <TableHead>{isAr ? "عنوان البانر" : "Banner Title"}</TableHead>
                    <TableHead>{isAr ? "الموضع" : "Position"}</TableHead>
                    <TableHead>{isAr ? "العرض المرتبط" : "Linked Offer"}</TableHead>
                    <TableHead>{isAr ? "الفترة الزمنية" : "Schedule"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                    <TableHead>{isAr ? "إجراءات" : "Actions"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBanners.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell>
                        <div className="relative h-12 w-22 overflow-hidden rounded-lg border border-border bg-secondary">
                          <Image
                            src={b.imageUrl}
                            alt={b.title}
                            fill
                            sizes="88px"
                            className="object-cover"
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-xs font-bold text-primary">
                        {b.title}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {b.position}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            b.offerStatus === "active"
                              ? "success"
                              : b.offerStatus === "expired"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {b.linkedOffer}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {b.period}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            b.status === "published"
                              ? "success"
                              : b.status === "auto_paused"
                                ? "warning"
                                : "outline"
                          }
                        >
                          {b.status === "published"
                            ? isAr
                              ? "منشور"
                              : "Published"
                            : b.status === "auto_paused"
                              ? isAr
                                ? "موقوف تلقائياً"
                                : "Auto-Paused"
                              : isAr
                                ? "مسودة"
                                : "Draft"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="link"
                            size="xs"
                            className="h-auto p-0 font-semibold text-info"
                            onClick={() => openEditBanner(b)}
                          >
                            {isAr ? "تعديل" : "Edit"}
                          </Button>
                          <Button
                            type="button"
                            variant="link"
                            size="xs"
                            className="h-auto p-0 font-semibold text-primary"
                            onClick={() => setPreviewBanner(b)}
                          >
                            {isAr ? "معاينة" : "Preview"}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      ) : null}

      {/* TAB 4: STATIC PAGES, FAQ, POLICIES & SEO EDITOR */}
      {activeTab === "pages" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "إدارة الصفحات الثابتة، الأسئلة الشائعة، السياسات، وبيانات السيو (SEO)"
                : "Static Pages, FAQ, Policies & SEO Metadata"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الصفحة" : "Page"}</TableHead>
                  <TableHead>{isAr ? "المسار" : "Slug"}</TableHead>
                  <TableHead>{isAr ? "حالة السيو (SEO)" : "SEO Health"}</TableHead>
                  <TableHead>{isAr ? "حالة النشر" : "Status"}</TableHead>
                  <TableHead>{isAr ? "آخر تعديل" : "Updated"}</TableHead>
                  <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pages.map((pg) => (
                  <TableRow key={pg.id}>
                    <TableCell className="text-xs font-bold text-primary">
                      {pg.title}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-info">
                      {pg.slug}
                    </TableCell>
                    <TableCell>
                      {pg.seoDescription.trim() ? (
                        <Badge variant="success">
                          {isAr ? "مكتمل" : "Complete"}
                        </Badge>
                      ) : (
                        <Badge variant="warning">
                          {isAr ? "ينقص Meta Description" : "Missing Meta"}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          pg.status === "published" ? "success" : "info"
                        }
                      >
                        {pg.status === "published"
                          ? isAr
                            ? "منشور"
                            : "Published"
                          : isAr
                            ? "مجدول"
                            : "Scheduled"}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {pg.updatedAt}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => openEditPage(pg)}
                        >
                          <Edit3 className="size-3.5" />
                          <span>{isAr ? "تحرير المحتوى والسيو" : "Edit & SEO"}</span>
                        </Button>
                        <Button asChild size="xs" variant="ghost">
                          <Link href={pg.slug}>
                            <ExternalLink className="size-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* TAB 5: MEDIA LIBRARY (1:1 with new_cms_media.png — Real Figma Photos!) */}
      {activeTab === "media" ? (
        <div className="flex flex-col gap-4">
          <Card className="flex-row flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
            <div className="relative min-w-60 flex-1">
              <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={mediaSearch}
                onChange={(e) => setMediaSearch(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحث باسم الملف، النص البديل (Alt)، أو القسم..."
                    : "Search filename, alt text, or section..."
                }
                className="ps-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-lg border border-border bg-background p-0.5">
                <Button
                  type="button"
                  size="xs"
                  variant={mediaView === "grid" ? "default" : "ghost"}
                  className="gap-1"
                  onClick={() => setMediaView("grid")}
                >
                  <Grid2x2 className="size-3.5" />
                  <span>{isAr ? "شبكة" : "Grid"}</span>
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant={mediaView === "list" ? "default" : "ghost"}
                  className="gap-1"
                  onClick={() => setMediaView("list")}
                >
                  <List className="size-3.5" />
                  <span>{isAr ? "قائمة" : "List"}</span>
                </Button>
              </div>
              <Button
                type="button"
                size="sm"
                className="gap-1.5"
                onClick={() => setUploadOpen(true)}
              >
                <Upload className="size-4" />
                <span>{isAr ? "رفع ملفات جديدة" : "Upload Files"}</span>
              </Button>
            </div>
          </Card>

          {mediaView === "grid" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filteredMedia.map((m) => (
                <Card
                  key={m.id}
                  className="overflow-hidden rounded-xl border border-border bg-card p-0"
                >
                  <div className="relative aspect-4/3 w-full bg-secondary">
                    <Image
                      src={m.url}
                      alt={m.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-2 p-3.5">
                    <p
                      dir="ltr"
                      className="truncate text-start font-mono text-xs font-bold text-primary"
                    >
                      {m.filename}
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant={m.usedIn.length > 0 ? "success" : "secondary"}
                      >
                        {m.usedIn.length > 0
                          ? isAr
                            ? `مستخدم (${m.usedIn.length})`
                            : `Used (${m.usedIn.length})`
                          : isAr
                            ? "غير مستخدم"
                            : "Unused"}
                      </Badge>
                      <Button
                        type="button"
                        variant="link"
                        size="xs"
                        className="h-auto p-0 font-semibold text-info"
                        onClick={() => setSelectedMedia(m)}
                      >
                        {isAr ? "التفاصيل" : "Details"}
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "الصورة" : "Thumb"}</TableHead>
                    <TableHead>{isAr ? "اسم الملف" : "Filename"}</TableHead>
                    <TableHead>{isAr ? "الأبعاد / الحجم" : "Size"}</TableHead>
                    <TableHead>{isAr ? "الاستخدام" : "Usage"}</TableHead>
                    <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMedia.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell>
                        <div className="relative h-10 w-16 overflow-hidden rounded-md border border-border">
                          <Image
                            src={m.url}
                            alt={m.alt}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {m.filename}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {m.dimensions} • {m.size}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={m.usedIn.length > 0 ? "success" : "secondary"}
                        >
                          {m.usedIn.length > 0
                            ? `${m.usedIn.length} ${isAr ? "مواضع" : "slots"}`
                            : isAr
                              ? "غير مستخدم"
                              : "Unused"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => setSelectedMedia(m)}
                        >
                          {isAr ? "التفاصيل" : "Details"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </div>
      ) : null}

      {/* TAB 6: PUBLISHING, SCHEDULING & VERSION HISTORY */}
      {activeTab === "publishing" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "سجل الإصدارات وجدولة النشر"
                : "Publishing Schedule & Version History"}
            </h2>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => setDiffOpen(true)}
            >
              {isAr ? "مقارنة الإصدارات (v2.4 ↔ v2.3)" : "Compare Versions"}
            </Button>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الإصدار" : "Version"}</TableHead>
                  <TableHead>{isAr ? "المحتوى" : "Target"}</TableHead>
                  <TableHead>{isAr ? "التغيير" : "Summary"}</TableHead>
                  <TableHead>{isAr ? "بواسطة" : "Author"}</TableHead>
                  <TableHead>{isAr ? "التاريخ" : "Date"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                  <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {CMS_VERSIONS.map((v) => (
                  <TableRow key={v.ver}>
                    <TableCell className="font-mono text-xs font-bold text-info">
                      {v.ver}
                    </TableCell>
                    <TableCell className="text-xs font-bold text-primary">
                      {v.target}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {v.note}
                    </TableCell>
                    <TableCell className="text-xs">{v.author}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {v.date}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          v.status === "منشور"
                            ? "success"
                            : v.status === "مجدول"
                              ? "info"
                              : "warning"
                        }
                      >
                        {v.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() =>
                          toast.success(
                            isAr
                              ? `تم اعتماد ونشر الإصدار ${v.ver}`
                              : `Published ${v.ver}`
                          )
                        }
                      >
                        {v.status === "منشور"
                          ? isAr
                            ? "استعادة"
                            : "Restore"
                          : isAr
                            ? "نشر الآن"
                            : "Publish"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* TAB 7: CONTENT AUDIT TRAIL */}
      {activeTab === "audit" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-bold text-primary">
              {isAr ? "سجل تدقيق تعديلات المحتوى" : "Content Audit Trail"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الوقت" : "Timestamp"}</TableHead>
                  <TableHead>{isAr ? "المستخدم" : "Editor"}</TableHead>
                  <TableHead>{isAr ? "الوحدة" : "Module"}</TableHead>
                  <TableHead>{isAr ? "الإجراء" : "Action"}</TableHead>
                  <TableHead>{isAr ? "العنصر" : "Target"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditLog.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {l.timestamp}
                    </TableCell>
                    <TableCell className="text-xs font-bold text-primary">
                      {l.actor}
                    </TableCell>
                    <TableCell className="text-xs">{l.module}</TableCell>
                    <TableCell className="text-xs">{l.action}</TableCell>
                    <TableCell className="font-mono text-xs text-info">
                      {l.target}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* Create / Edit Banner Dialog */}
      <Dialog open={bannerDialogOpen} onOpenChange={setBannerDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingBanner
                ? isAr
                  ? "تعديل البانر الترويجي"
                  : "Edit Banner"
                : isAr
                  ? "إضافة بانر ترويجي جديد"
                  : "Add New Promotional Banner"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "عنوان البانر" : "Banner Title"}</Label>
              <Input
                value={bTitle}
                onChange={(e) => setBTitle(e.target.value)}
                placeholder="خصم 15% على فيتامينات الشتاء"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "موضع العرض" : "Display Position"}</Label>
              <Select value={bPos} onValueChange={setBPos}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="البانر الرئيسي (Hero)">
                    البانر الرئيسي (Hero)
                  </SelectItem>
                  <SelectItem value="البانر الترويجي الأوسط">
                    البانر الترويجي الأوسط
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "العرض المرتبط" : "Linked Offer"}</Label>
              <Input value={bOffer} onChange={(e) => setBOffer(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setBannerDialogOpen(false)}
            >
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              onClick={() => {
                if (!bTitle.trim()) return;
                if (editingBanner) {
                  setBanners((prev) =>
                    prev.map((x) =>
                      x.id === editingBanner.id
                        ? { ...x, title: bTitle.trim(), position: bPos, linkedOffer: bOffer }
                        : x
                    )
                  );
                  toast.success(isAr ? "تم تحديث البانر" : "Banner updated");
                } else {
                  setBanners((prev) => [
                    {
                      id: `bn-${Date.now()}`,
                      title: bTitle.trim(),
                      position: bPos,
                      linkedOffer: bOffer,
                      offerStatus: "active",
                      period: "2027-01-01 → 2027-01-31",
                      status: "published",
                      imageUrl: "/images/cms-media-3.webp",
                      ctaLabel: "تسوق الآن",
                      ctaHref: "/offers",
                    },
                    ...prev,
                  ]);
                  toast.success(isAr ? "تمت إضافة البانر بنجاح" : "Banner added");
                }
                setBannerDialogOpen(false);
              }}
            >
              {isAr ? "حفظ البانر" : "Save Banner"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Banner Preview Dialog */}
      <Dialog
        open={Boolean(previewBanner)}
        onOpenChange={(open) => {
          if (!open) setPreviewBanner(null);
        }}
      >
        <DialogContent className="max-w-2xl">
          {previewBanner ? (
            <>
              <DialogHeader>
                <DialogTitle>
                  {isAr ? "معاينة البانر على الموقع" : "Banner Preview"}
                </DialogTitle>
              </DialogHeader>
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border">
                <Image
                  src={previewBanner.imageUrl}
                  alt={previewBanner.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 640px"
                  className="object-cover"
                />
                <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-brand-navy/85 via-brand-navy/30 to-transparent p-6 text-white">
                  <Badge variant="accent" className="mb-2 w-fit">
                    {previewBanner.linkedOffer}
                  </Badge>
                  <h3 className="text-xl font-bold">{previewBanner.title}</h3>
                  <p className="text-xs text-white/80">
                    {previewBanner.position} • {previewBanner.period}
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setPreviewBanner(null)}>
                  {isAr ? "إغلاق المعاينة" : "Close"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Section Editor Dialog */}
      <Dialog
        open={Boolean(editingSection)}
        onOpenChange={(open) => {
          if (!open) setEditingSection(null);
        }}
      >
        <DialogContent className="max-w-lg">
          {editingSection ? (
            <>
              <DialogHeader>
                <DialogTitle>{editingSection.name}</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-3 py-2">
                <div className="flex flex-col gap-1.5">
                  <Label>{isAr ? "المحتوى النصي للقسم" : "Section Copy"}</Label>
                  <Textarea
                    rows={4}
                    value={secSummary}
                    onChange={(e) => setSecSummary(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setEditingSection(null)}
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </Button>
                <Button
                  onClick={() => {
                    setSections((prev) =>
                      prev.map((x) =>
                        x.id === editingSection.id
                          ? { ...x, summary: secSummary, status: "published" }
                          : x
                      )
                    );
                    setEditingSection(null);
                    toast.success(
                      isAr ? "تم حفظ ونشر تعديلات القسم" : "Section saved"
                    );
                  }}
                >
                  {isAr ? "حفظ ونشر" : "Save & Publish"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Static Page & SEO Editor Dialog */}
      <Dialog
        open={Boolean(editingPage)}
        onOpenChange={(open) => {
          if (!open) setEditingPage(null);
        }}
      >
        <DialogContent className="max-w-xl">
          {editingPage ? (
            <>
              <DialogHeader>
                <DialogTitle>
                  {editingPage.title} ({editingPage.slug})
                </DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-3 py-2">
                <div className="flex flex-col gap-1.5">
                  <Label>{isAr ? "عنوان السيو (Meta Title)" : "Meta Title"}</Label>
                  <Input
                    value={pSeoTitle}
                    onChange={(e) => setPSeoTitle(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>
                    {isAr ? "الوصف التعريفي (Meta Description)" : "Meta Description"}
                  </Label>
                  <Textarea
                    rows={2}
                    value={pSeoDesc}
                    onChange={(e) => setPSeoDesc(e.target.value)}
                    placeholder={
                      isAr
                        ? "وصف تعريفي مختصر لمحركات البحث (140-160 حرفاً)..."
                        : "Concise SEO meta description..."
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>{isAr ? "محتوى الصفحة" : "Page Body"}</Label>
                  <Textarea
                    rows={4}
                    value={pBody}
                    onChange={(e) => setPBody(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setEditingPage(null)}>
                  {isAr ? "إلغاء" : "Cancel"}
                </Button>
                <Button
                  onClick={() => {
                    setPages((prev) =>
                      prev.map((x) =>
                        x.id === editingPage.id
                          ? {
                              ...x,
                              seoTitle: pSeoTitle,
                              seoDescription: pSeoDesc,
                              body: pBody,
                              status: "published",
                            }
                          : x
                      )
                    );
                    setEditingPage(null);
                    toast.success(
                      isAr
                        ? "تم حفظ الصفحة وبيانات السيو بنجاح"
                        : "Page & SEO metadata saved"
                    );
                  }}
                >
                  <CheckCircle2 className="size-4" />
                  <span>{isAr ? "حفظ ونشر" : "Save & Publish"}</span>
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Media Details & Usage Dialog */}
      <Dialog
        open={Boolean(selectedMedia)}
        onOpenChange={(open) => {
          if (!open) setSelectedMedia(null);
        }}
      >
        <DialogContent className="max-w-lg">
          {selectedMedia ? (
            <>
              <DialogHeader>
                <DialogTitle dir="ltr" className="text-start font-mono text-sm">
                  {selectedMedia.filename}
                </DialogTitle>
              </DialogHeader>
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-secondary">
                <Image
                  src={selectedMedia.url}
                  alt={selectedMedia.alt}
                  fill
                  sizes="480px"
                  className="object-cover"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-border p-2.5">
                  <span className="text-muted-foreground">
                    {isAr ? "الأبعاد / الحجم" : "Dimensions"}
                  </span>
                  <p className="font-mono font-bold text-primary">
                    {selectedMedia.dimensions} • {selectedMedia.size}
                  </p>
                </div>
                <div className="rounded-lg border border-border p-2.5">
                  <span className="text-muted-foreground">
                    {isAr ? "أماكن الاستخدام" : "Used In"}
                  </span>
                  <p className="font-semibold text-primary">
                    {selectedMedia.usedIn.length > 0
                      ? selectedMedia.usedIn.join("، ")
                      : isAr
                        ? "غير مستخدم حالياً"
                        : "Not in use"}
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setSelectedMedia(null)}>
                  {isAr ? "إغلاق" : "Close"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Upload Media Dialog */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? "رفع وسائط جديدة" : "Upload Media"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "اسم الملف" : "Filename"}</Label>
              <Input
                dir="ltr"
                value={uploadName}
                onChange={(e) => setUploadName(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "النص البديل (Alt)" : "Alt Text"}</Label>
              <Input
                value={uploadAlt}
                onChange={(e) => setUploadAlt(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUploadOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              onClick={() => {
                if (!uploadName.trim()) return;
                setMedia((prev) => [
                  {
                    id: `med-${Date.now()}`,
                    filename: uploadName.trim(),
                    url: "/images/cms-media-2.webp",
                    dimensions: "1200 × 800",
                    size: "142 KB",
                    alt: uploadAlt.trim() || uploadName.trim(),
                    usedIn: [],
                    uploadedAt: "2026-12-29",
                  },
                  ...prev,
                ]);
                setUploadOpen(false);
                setActiveTab("media");
                toast.success(
                  isAr ? "تمت إضافة الملف لمكتبة الوسائط" : "Media uploaded"
                );
              }}
            >
              {isAr ? "رفع وحفظ" : "Upload"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Version Comparison Dialog */}
      <Dialog open={diffOpen} onOpenChange={setDiffOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {isAr
                ? "مقارنة الإصدارات (v2.3 مقابل v2.4)"
                : "Version Comparison (v2.3 vs v2.4)"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <Card className="gap-2 border-destructive-border bg-destructive-soft/40 p-4">
              <Badge variant="outline" className="w-fit font-mono">
                v2.3 (السابق)
              </Badge>
              <p className="text-muted-foreground">
                خصم 10% على منتجات العناية بالبشرة — بدون حد أقصى — غير مرتبط
                بعرض.
              </p>
            </Card>
            <Card className="gap-2 border-success/30 bg-success-soft/50 p-4">
              <Badge variant="success" className="w-fit font-mono">
                v2.4 (الحالي)
              </Badge>
              <p className="font-medium text-primary">
                خصم 15% على فيتامينات الشتاء والعناية — بحد أقصى 200 EGP — مرتبط
                تلقائياً بعرض OFF-2026-014.
              </p>
            </Card>
          </div>
          <DialogFooter>
            <Button onClick={() => setDiffOpen(false)}>
              {isAr ? "إغلاق" : "Close"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
