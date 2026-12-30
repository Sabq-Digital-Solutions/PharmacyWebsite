export const CONTENT_PATH = "/admin/content";

export interface SectionCard {
  title: string;
  ctaLabel: string;
  description: string;
  href: string;
  imageUrl: string;
}

export interface BannerItem {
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
  subtitle?: string;
  mobileImageUrl?: string;
}

export interface HomepageSectionItem {
  id: string;
  name: string;
  slot: string;
  summary: string;
  status: "published" | "draft";
  updatedAt: string;
  editor: string;
  hidden?: boolean;
  order?: number;
  cards?: SectionCard[];
}

export interface StaticPageItem {
  id: string;
  title: string;
  slug: string;
  type: "static" | "faq" | "contact" | "policy";
  status: "published" | "scheduled" | "draft";
  seoTitle: string;
  seoDescription: string;
  body: string;
  updatedAt: string;
  imageUrl?: string;
}

export interface MediaAssetItem {
  id: string;
  filename: string;
  url: string;
  dimensions: string;
  size: string;
  alt: string;
  usedIn: string[];
  uploadedAt: string;
  folder?: string;
}

export const INITIAL_BANNERS: BannerItem[] = [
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

export const INITIAL_SECTIONS: HomepageSectionItem[] = [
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

export const INITIAL_PAGES: StaticPageItem[] = [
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

export const INITIAL_MEDIA: MediaAssetItem[] = [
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
