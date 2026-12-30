# Design System — صيدليات آل عمران

> **الإصدار:** 2.0 • **التاريخ:** 2026-12-29
> **مصدر الحقيقة:** `client/src/app/globals.css` (الـ tokens) و `client/src/components/ui/` (المكونات) و ملف Figma `Al-Omran Pharmacy Website`.
> لو المستند اختلف عن الكود، **الكود هو الصح**.

المستندات المرتبطة: [Business Analysis](01-business-analysis.md) • [SRS](02-srs.md) • [Diagrams](03-diagrams.md)

---

## 1. المبادئ

1. **الثقة والوضوح:** ده منتج صحي. المعلومة (الحالة، السعر، محتاج روشتة) أهم من الزخرفة.
2. **العربي الأول:** RTL هو الأساس و LTR مدعوم بنفس الجودة.
3. **Semantic tokens فقط:** مفيش hex جوه المكونات.
4. **Shadcn فقط:** مفيش `button` أو `input` أو `select` أو `textarea` خام.
5. **كل حالة ليها شكل:** loading و empty و error و validation.

## 2. الألوان

| Token | Light | Dark | الاستخدام |
| --- | --- | --- | --- |
| `background` | `#F7FAFC` | `#0B1420` | خلفية الصفحة |
| `card` | `#FFFFFF` | `#111D2E` | الكروت |
| `popover` | `#FFFFFF` | `#162438` | المودالز والقوائم |
| `foreground` | `#1A1C1F` | `#F1F5F9` | النص الأساسي |
| `muted-foreground` | `#43474F` | `#9DB0C7` | نص ثانوي |
| `subtle-foreground` | `#6B7280` | `#7E94AE` | captions |
| `primary` | `#123B70` | `#4C8FD1` | CTA والعناوين |
| `primary-hover` | `#003256` | `#6AA5DE` | hover |
| `accent` | `#F28C28` | `#F59E42` | CTA عالي الأولوية (اطلب بالروشتة) |
| `accent-hover` | `#D97706` | `#FBBF77` | hover |
| `secondary` / `muted` | `#EAF2F8` | `#182B43` | أسطح ملوّنة هادية |
| `info` / `info-soft` | `#2878B9` / `#EAF2F8` | `#5AA3DF` / `#122A45` | روابط ومعلومات |
| `success` / `-soft` | `#1B7A43` / `#E6F4EC` | `#34C271` / `#0E2E1D` | متوفر، معتمد |
| `warning` / `-soft` | `#B45309` / `#FEF3C7` | `#F5B342` / `#33230A` | قيد المراجعة |
| `destructive` / `-soft` | `#BA1A1A` / `#FFDAD6` | `#F06565` / `#3B1214` | خطأ، مرفوض |
| `border` / `input` | `#D5DFEB` | `#22354F` / `#283F5E` | الحدود |
| `ring` / `ring-glow` | `#2878B9` / `#EAF2F8` | `#5AA3DF` / `#183454` | focus |
| `brand-navy` | `#123B70` | `#123B70` | كروت navy ثابتة |
| `header-bg` | `#123B70` | `#08101B` | شريط الإعلان |
| `footer-bg` | `#0C2648` | `#060D16` | الفوتر |

فيه كمان tokens للـ `sidebar` والـ charts.

### ألوان الحالات (موحّدة)

| المعنى | Variant | أمثلة |
| --- | --- | --- |
| ناجح | `success` | متوفر، تم التسليم، approved |
| انتظار | `warning` | pending review، مخزون منخفض |
| معلومة | `info` | مجدول، قيد التنفيذ |
| مشكلة | `destructive` | مرفوض، نفد المخزون |
| محايد | `outline` / `secondary` | منتهي، تصنيف |

### حالات الكيانات

| الكيان | `warning` | `info` / `accent` | `success` | `destructive` |
| --- | --- | --- | --- | --- |
| طلب | مراجعة الصيدلي | مراجعة التأمين، توصيل / تجميع (`accent`) | مكتمل | ملغى |
| تحويل مخزون | بانتظار الاعتماد | في الطريق | تم الاستلام | مرفوض |
| مخزون | منخفض | — | متوفر | نافد |
| مطالبة تأمين | استكمال بيانات | قيد المراجعة | معتمدة | مرفوضة |

> الحالة متتوصلش باللون بس. لازم معاها نص أو أيقونة.

## 3. الخطوط

| الدور | الخط |
| --- | --- |
| الأساسي (`font-sans`, `font-heading`) | IBM Plex Sans Arabic — 400/500/600/700 |
| الأرقام والأكواد (`font-mono`) | Inter |

| المستوى | الحجم | Line height |
| --- | --- | --- |
| Micro | 11px | `leading-4` |
| Caption / Badge | 12px `text-xs` | `leading-4` |
| Body | 14px `text-sm` | `leading-5` / `leading-5.5` |
| Card title | 16px `text-base` | `leading-6` |
| Section title | 24px `text-2xl` | `leading-8` |
| Hero | 32–40px | `leading-10` / `leading-12` |

## 4. المسافات والشكل

**المسافات:** مقياس Tailwind (مضاعفات 4px). بين حقول الفورم `gap-3`، بين الـ label والحقل `gap-1.5`، padding الكارت `p-5`.

**Radii** (من `@theme`):

| Token | القيمة | الاستخدام المقصود |
| --- | --- | --- |
| `rounded-sm` | 4px | أزرار `xs` |
| `rounded-md` | 8px | أزرار و inputs |
| `rounded-lg` | 12px | كروت صغيرة |
| `rounded-xl` | 16px | كروت رئيسية وبانرات |
| `rounded-full` | pill | badges و avatars |

**Shadows:** `shadow-focus` (حلقة 2px) و `shadow-elevated` (للعناصر العائمة).

**Layout:** الموقع `max-w-330` مع `px-4 sm:px-8` • اللوحة `max-w-350` • Desktop من `lg` (1024px) • Mobile بـ bottom nav و drawer • أصغر touch target من 40 لـ 44px.

## 5. المكونات

### 5.1 Button

| Variant | متى |
| --- | --- |
| `default` | الإجراء الأساسي |
| `accent` | CTA تسويقي مهم |
| `outline` | إجراء ثانوي، إلغاء |
| `secondary` / `ghost` | إجراءات خفيفة |
| `success` / `warning` / `info` | إجراءات الحالة في اللوحة |
| `destructive` / `destructive-soft` | رفض وحذف |
| `link` | رابط نصي |

| Size | الارتفاع |
| --- | --- |
| `xs` | 28px |
| `sm` | 34px |
| `default` | 40px |
| `lg` | 44px |
| `xl` | 48px |
| `icon-xs` / `icon-sm` / `icon` / `icon-lg` | 28 / 34 / 40 / 44px |

### 5.2 Badge
ارتفاع ثابت `h-6` و pill. الـ variants: `default, accent, secondary, info, success, warning, destructive, outline, ghost, link`.

### 5.3 باقي الـ primitives
`input, textarea, label, field, select, checkbox, radio-group, switch, card, alert, dialog, sheet, dropdown-menu, popover, tooltip, tabs, accordion, table, pagination, breadcrumb, avatar, separator, progress, skeleton, scroll-area, chart, sonner, direction`

### 5.4 مكونات المشروع

| المجلد | المكونات |
| --- | --- |
| `shared/` | product-card, empty-state-card, page-breadcrumb, locale-switcher, theme-toggle, pharmacy-chatbot |
| `layout/` | site-header, mega-menu, announcement-bar, mobile-bottom-nav, mobile-drawer, site-footer, page-shell |
| `home/` | أقسام الصفحة الرئيسية |
| `features/admin/` | admin-shell, admin-tab-bar, admin-access-denied, admin-module-guard |

## 6. أنماط الاستخدام

### الفورمات
- كل input ليه `Label` ظاهر. الـ placeholder مثال للصيغة بس.
- المطلوب عليه `*` والاختياري مكتوب عليه "(اختياري)".
- التحقق بـ Zod schema من `lib/validators`.
- رسالة الخطأ تقول إيه الغلط وإزاي يتصلح.
- القيم المحدودة (حي، دور، حالة) `Select` مش نص حر.
- رفع الملفات: `accept` محدد، والتحقق بـ `isAcceptedUpload` (≤ 5MB). المستندات صورة أو PDF، وصور المحتوى صور بس.
- التواريخ `Input type="date"`، والنهاية بعد البداية.
- الأكواد والإيميلات تترفض لو مكررة.
- زرار الحفظ مبيقفلش المودال ولا يقول "تم" لو فيه حقل غلط: toast بالخطأ والبيانات تفضل.
- فلوس البطاقة متتكتبش في فورم بتاعنا. بوابة دفع معتمدة بس.

### المودالز
- للتأكيد (حذف، رفض، إلغاء) والمعاينة السريعة بس. الإضافة والتعديل والتفاصيل **صفحات** ليها رابط.
- `DialogContent` بحد أقصى `max-h-[calc(100dvh-2rem)]` وبيعمل scroll.
- زرار الإلغاء `outline` والإجراء الأساسي باسم الفعل (حفظ، إنشاء، اعتماد).
- الإجراء اللي مبيترجعش (رفض روشتة، إلغاء طلب) بيطلب **سبب مكتوب** وزرار `destructive`.
- الفورم بيتملى بالقيم الحالية عند التعديل (controlled inputs، مش `defaultValue`).

### الجداول
- `Table` من Shadcn، الأرقام والأكواد `font-mono`، الإجراءات في آخر عمود.

### صفحة وحدة في اللوحة
الترتيب من فوق:
1. breadcrumb ← عنوان + badge ← وصف سطر ← أزرار الإجراءات الأساسية.
2. فلاتر (`Select` و `Input`).
3. `AdminTabBar` بخط تحت التبويب النشط، و badge بالعدد.
4. محتوى التبويب: KPI cards (شبكة 2 ← 4 أعمدة) ثم جداول أو قوائم.
5. التفاصيل صفحة مستقلة بتبويبات، ومعاها رابط رجوع للقائمة. وكل route فيه `loading.tsx` بيعرض `Skeleton`.

البيانات اللي الوحدة بتملكها تتخزن بـ `useAdminState` علشان متضيعش مع التنقل.

### الصلاحيات في الواجهة
- العنصر اللي الدور مالوش حق فيه **يتخفي**، مش يتعطل.
- الصفحة الممنوعة تعرض `admin-access-denied` بالأقسام المتاحة.

### Feedback
- `sonner` toast للنجاح والفشل.
- `empty-state-card` لما مفيش نتايج.
- `Skeleton` و `loading.tsx` للتحميل.

## 7. RTL و i18n
- `inset-s-*` / `inset-e-*` و `ms/me/ps/pe` و `text-start`، مش left/right.
- الأرقام والإيميل والموبايل `dir="ltr"`.
- الأيقونات الاتجاهية (أسهم) تتعكس.

## 8. Accessibility (الهدف WCAG AA)
- focus ring ظاهر على كل عنصر تفاعلي.
- كل زرار أيقونة ليه `aria-label`.
- صور المنتجات ليها `alt`.
- التباين يتراجع في Light و Dark.

## 9. حالة الالتزام الحالية

| البند | الوضع |
| --- | --- |
| Shadcn فقط، مفيش عناصر خام | ✅ |
| مفيش hex في المكونات | ✅ (ما عدا شاشة عرض الـ design system نفسها) |
| Light / Dark و RTL / LTR | ✅ |
| `loading.tsx` / skeletons لكل route | ❌ مفيش `loading.tsx` خالص، والـ Skeleton مستخدم في مكانين بس |
| React Hook Form + Zod لكل فورم | ⚠️ فورمات auth والتواصل بس بـ RHF، والباقي `useState` |
| `Label` مربوط بالـ input (`htmlFor`) | ⚠️ ناقص في أغلب فورمات اللوحة |
| علامة `*` على الحقول المطلوبة | ⚠️ في الموقع بس، مش في اللوحة |
| مراجعة accessibility | لم تتم |
| رسائل اللوحة في `messages/*.json` | ⚠️ النصوص مكتوبة inline بـ `isAr` |
