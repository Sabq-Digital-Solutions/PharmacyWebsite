# Diagrams — صيدليات آل عمران

> **التاريخ:** 2026-12-27 • المخططات بصيغة Mermaid (بتظهر على GitHub وفي VS Code بإضافة Mermaid).
> **الخط المتقطع أو كلمة "ناقص"** معناها إن الجزء ده لسه مش منفذ.

المستندات المرتبطة: [Business Analysis](01-business-analysis.md) • [SRS](02-srs.md) • [Design System](04-design-system.md)

## الفهرس

1. [المعمارية الحالية](#1-المعمارية-الحالية)
2. [خريطة الموقع](#2-خريطة-الموقع)
3. [Use Case — الموقع](#3-use-case--الموقع)
4. [Use Case — لوحة التحكم](#4-use-case--لوحة-التحكم)
5. [Activity — رحلة الطلب](#5-activity--رحلة-الطلب)
6. [Activity — طلب التأمين](#6-activity--طلب-التأمين)
7. [Activity — اليوم في لوحة التحكم](#7-activity--اليوم-في-لوحة-التحكم)
8. [DFD Level 0](#8-dfd-level-0)
9. [DFD Level 1 — الموقع](#9-dfd-level-1--الموقع)
10. [DFD Level 1 — لوحة التحكم](#10-dfd-level-1--لوحة-التحكم)
11. [Sequence — Checkout الحالي](#11-sequence--checkout-الحالي)
12. [Sequence — طلب بروشتة بعد الربط](#12-sequence--طلب-بروشتة-بعد-الربط)
13. [State — طلب الموقع](#13-state--طلب-الموقع)
14. [State — طلب اللوحة](#14-state--طلب-اللوحة)
15. [State — مطالبة التأمين](#15-state--مطالبة-التأمين)
16. [State — تحويل المخزون](#16-state--تحويل-المخزون)
17. [ERD المقترح](#17-erd-المقترح)

---

## 1. المعمارية الحالية

```mermaid
flowchart TB
  U["العميل"] --> SF
  S["موظف الصيدلية"] --> AD
  subgraph Browser["المتصفح"]
    SF["Storefront pages"] <--> SS["StorefrontProvider"]
    AD["Admin pages"] <--> AS["AdminProvider"]
  end
  subgraph Next["Next.js 16"]
    PX["proxy.ts — i18n وتحويل غير الموظفين من admin"]
    NA["NextAuth — mock بأدوار"]
  end
  SF --> PX
  AD --> PX
  SF --> NA
  SS --- D1["seed.ts"]
  AS --- D2["admin-seed.ts"]
  SS -. "ناقص: لا يوجد ربط" .- AS
  SS -. "ناقص" .-> API["Node.js API + MySQL"]
  AS -. "ناقص" .-> API
```

## 2. خريطة الموقع

```mermaid
flowchart LR
  H["الرئيسية"]
  H --> CAT["الكتالوج"]
  CAT --> c1["categories / brands / offers / search"]
  CAT --> c2["products/slug"]
  H --> BUY["الشراء"]
  BUY --> b1["cart"] --> b2["checkout"]
  BUY --> b3["wishlist"]
  H --> SRV["الخدمات"]
  SRV --> s1["services/prescription"]
  SRV --> s2["services/insurance"]
  H --> ORD["الطلبات"]
  ORD --> o1["orders"] --> o2["orders/orderNumber"]
  ORD --> o3["track-order"]
  H --> ACC["الحساب"]
  ACC --> a1["auth: sign-in / register / forgot / otp / reset"]
  ACC --> a2["account / notifications"]
  H --> INF["معلومات"]
  INF --> i1["about / branches / contact / faq / terms / privacy / returns"]
  H --> ADM["admin"]
  ADM --> m1["users / products / inventory / orders"]
  ADM --> m2["branches / pos / customers / reports"]
  ADM --> m3["offers / content / notifications / settings"]
```

## 3. Use Case — الموقع

```mermaid
flowchart LR
  G(["زائر"])
  R(["عميل مسجل"])
  subgraph SF["الموقع"]
    u1(["تصفح وبحث"])
    u2(["إدارة السلة والمفضلة"])
    u3(["إتمام طلب"])
    u4(["رفع روشتة"])
    u5(["طلب تأمين"])
    u6(["تتبع طلب"])
    u7(["تواصل معنا"])
    u8(["تسجيل ودخول"])
    u9(["إدارة العناوين"])
    u10(["تذكيرات الأدوية"])
    u11(["سجل الطلبات"])
  end
  G --- u1
  G --- u2
  G --- u3
  G --- u4
  G --- u5
  G --- u6
  G --- u7
  G --- u8
  R --- u9
  R --- u10
  R --- u11
  R -. "يرث كل صلاحيات الزائر" .-> G
  u3 -. "include لو فيه Rx" .-> u4
```

## 4. Use Case — لوحة التحكم

```mermaid
flowchart LR
  OW(["Owner"])
  MG(["Manager"])
  PH(["Pharmacist"])
  IN(["Inventory Staff"])
  CS(["Customer Service"])
  subgraph AD["لوحة التحكم"]
    a1(["المستخدمين والصلاحيات"])
    a2(["الإعدادات والمحتوى"])
    a3(["الفروع"])
    a4(["POS"])
    a5(["التقارير"])
    a6(["المنتجات"])
    a7(["المخزون والجرد والتحويلات"])
    a8(["مراجعة الروشتات"])
    a9(["الطلبات والإسناد"])
    a10(["مراجعة التأمين"])
    a11(["العملاء والمتابعة"])
  end
  OW --- a1
  OW --- a2
  OW -. "كل وحدات المدير" .-> MG
  MG --- a3
  MG --- a4
  MG --- a5
  MG --- a6
  MG --- a7
  MG --- a9
  MG --- a10
  MG --- a8
  MG --- a11
  PH --- a6
  PH --- a8
  PH --- a9
  PH --- a7
  IN --- a7
  IN --- a6
  CS --- a9
  CS --- a10
  CS --- a11
```

## 5. Activity — رحلة الطلب

```mermaid
flowchart TD
  A(["بداية"]) --> B["تصفح أو بحث"]
  B --> C{"المنتج محتاج روشتة؟"}
  C -- "لا" --> D["أضف للسلة"]
  C -- "أيوه" --> E["رفع الروشتة"]
  E --> F{"ملف مقبول؟ صورة أو PDF حتى 5MB"}
  F -- "لا" --> E
  F -- "أيوه" --> D
  D --> G["checkout: البيانات والعنوان والدفع"]
  G --> H{"البيانات صحيحة والشروط متوافق عليها؟"}
  H -- "لا" --> G
  H -- "أيوه" --> I{"كل أصناف Rx ليها روشتة؟"}
  I -- "لا" --> J["ارجع للسلة وارفق"] --> G
  I -- "أيوه" --> K{"الطلب فيه Rx؟"}
  K -- "أيوه" --> L["pending_review"]
  K -- "لا" --> M["processing"]
  L --> N{"قرار الصيدلي"}
  N -- "اعتماد" --> M
  N -. "رفض — ناقص في اللوحة" .-> O(["rejected"])
  M --> P["تجهيز"] --> Q["خرج للتوصيل"] --> R(["تم التسليم"])
```

## 6. Activity — طلب التأمين

```mermaid
flowchart TD
  A(["العميل يفتح services/insurance"]) --> B["الجهة ورقم الكارنيه والبيانات"]
  B --> C["رفع الكارنيه والمستندات"]
  C --> D{"البيانات كاملة؟"}
  D -- "لا" --> B
  D -- "أيوه" --> E["رقم مرجع INS"]
  E -. "ناقص: الطلب لا يصل للوحة" .-> F["pending_review"]
  F --> G["خدمة العملاء تراجع"]
  G --> H{"القرار"}
  H -- "موافقة" --> I(["approved"])
  H -- "استكمال + سبب" --> J["needs_info"]
  H -- "رفض + سبب" --> K(["rejected"])
  J -. "ناقص: إشعار العميل وإعادة الرفع" .-> F
```

## 7. Activity — اليوم في لوحة التحكم

```mermaid
flowchart TD
  A(["فتح اللوحة"]) --> G{"حساب موظف؟"}
  G -- "لا" --> L["صفحة sign-in"] --> A
  G -- "أيوه" --> B["نظرة عامة وإشعارات حسب الدور"]
  B --> C{"الدور"}
  C -- "صيدلي" --> P1["طابور الروشتات"] --> P2["معاينة واعتماد"]
  C -- "خدمة عملاء" --> S1["إسناد الطلبات"] --> S2["مراجعة التأمين"] --> S3["مهام المتابعة"]
  C -- "مخزون" --> I1["النواقص والصلاحية"] --> I2["تحويل أو جرد"] --> I3["تسوية"]
  C -- "مدير" --> M1["اعتماد التحويلات"] --> M2["مزامنة POS ومعالجة الأخطاء"] --> M3["التقارير"]
  C -- "مالك" --> O1["المستخدمين والفروع"] --> O2["الكوبونات والإعدادات"]
```

## 8. DFD Level 0

```mermaid
flowchart LR
  CU["العميل"]
  ST["موظفي الصيدلية"]
  IC["شركات التأمين"]
  POS["أنظمة POS"]
  SYS(("0. منصة آل عمران"))
  CU -- "طلبات وروشتات وبيانات" --> SYS
  SYS -- "حالة الطلب والإشعارات" --> CU
  ST -- "منتجات ومخزون وقرارات" --> SYS
  SYS -- "طوابير العمل والتقارير" --> ST
  SYS -. "مطالبات — يدوي حالياً" .-> IC
  POS -. "مبيعات الفروع — محاكاة" .-> SYS
```

## 9. DFD Level 1 — الموقع

```mermaid
flowchart LR
  CU["العميل"]
  P1(("1.1 الكتالوج"))
  P2(("1.2 السلة"))
  P3(("1.3 الطلب"))
  P4(("1.4 طلبات الخدمات"))
  P5(("1.5 الحساب"))
  D1[("D1 seed: منتجات")]
  D2[("D2 cartItems")]
  D3[("D3 orders")]
  D4[("D4 addresses و reminders")]
  X["لا يوجد تخزين — ناقص"]
  D1 --> P1 --> CU
  CU -- "صنف وكمية وروشتة" --> P2 <--> D2
  D2 --> P3
  CU -- "بيانات وعنوان ودفع" --> P3 --> D3
  D3 -- "حالة وتفاصيل" --> CU
  CU -- "روشتة أو تأمين أو رسالة" --> P4 -.-> X
  CU <--> P5 <--> D4
  D4 -- "عنوان محفوظ" --> P3
```

## 10. DFD Level 1 — لوحة التحكم

```mermaid
flowchart LR
  ST["الموظف"]
  P1(("2.1 الكتالوج"))
  P2(("2.2 المخزون"))
  P3(("2.3 الطلبات"))
  P4(("2.4 العملاء والتأمين"))
  P5(("2.5 الفروع و POS"))
  P6(("2.6 الإدارة"))
  D1[("products / categories / brands")]
  D2[("inventory / transfers")]
  D3[("orders")]
  D4[("customers / claims")]
  D5[("branches / posBatches")]
  D6[("users / roles / coupons")]
  AU[("auditLog")]
  ST --> P1 <--> D1
  ST --> P2 <--> D2
  ST --> P3 <--> D3
  ST --> P4 <--> D4
  ST --> P5 <--> D5
  ST --> P6 <--> D6
  D5 -- "أسماء الفروع" --> P2
  D1 -- "التصنيف والماركة" --> P1
  P1 --> AU
  P2 --> AU
  P3 --> AU
  P4 --> AU
  P5 --> AU
  P6 --> AU
  AU -- "سجل النشاط" --> ST
```

> ملاحظة: التغطية في `auditLog` جزئية. تعديل المنتج والمستخدم والفرع والصلاحيات مبيتسجلش.

## 11. Sequence — Checkout الحالي

```mermaid
sequenceDiagram
  actor C as العميل
  participant V as CheckoutView
  participant Z as checkoutSchema
  participant S as StorefrontProvider
  C->>V: يملأ البيانات ويضغط إتمام الطلب
  V->>Z: safeParse
  alt بيانات غلط
    Z-->>V: errors
    V-->>C: رسالة التحقق
  else صنف Rx من غير روشتة
    V-->>C: أرفق الروشتة
  else سليم
    opt مسجل واختار حفظ العنوان
      V->>S: addAddress
    end
    V->>S: placeOrder
    S-->>V: رقم طلب ALM
    V->>S: clearCart
    V-->>C: شاشة التأكيد
  end
```

## 12. Sequence — طلب بروشتة بعد الربط

```mermaid
sequenceDiagram
  actor C as العميل
  participant W as الموقع
  participant A as API
  participant DB as MySQL
  actor P as الصيدلي
  C->>W: رفع الروشتة
  W->>A: POST /uploads
  A-->>W: fileId
  C->>W: تأكيد الطلب
  W->>A: POST /orders
  A->>DB: تحقق من المخزون واحجز الكمية
  A-->>W: رقم الطلب pending_review
  P->>A: GET طابور المراجعة
  A-->>P: الطلب ورابط مؤقت للملف
  alt اعتماد
    P->>A: PATCH approve
    A->>DB: approved ثم processing و audit
    A-->>C: إشعار بالاعتماد
  else رفض
    P->>A: PATCH reject مع السبب
    A->>DB: rejected وفك الحجز و audit
    A-->>C: إشعار بالسبب
  end
```

## 13. State — طلب الموقع

الأسماء من `OrderStatus`. الانتقالات دي **هي المطلوبة**، والموقع حالياً بينشئ الحالة الأولى بس.

```mermaid
stateDiagram-v2
  [*] --> pending_review : فيه Rx
  [*] --> processing : من غير Rx
  pending_review --> approved : اعتماد الصيدلي
  pending_review --> rejected : رفض
  approved --> processing
  processing --> out_for_delivery
  out_for_delivery --> delivered
  pending_review --> cancelled
  processing --> cancelled
  delivered --> [*]
  rejected --> [*]
  cancelled --> [*]
```

## 14. State — طلب اللوحة

الانتقالات المرسومة هي **الموجودة فعلاً** في الواجهة.

```mermaid
stateDiagram-v2
  [*] --> pending_pharmacist
  [*] --> consolidating
  pending_pharmacist --> preparing : اعتماد الوصفة
  consolidating --> preparing : اكتمال التجميع
  preparing --> out_for_delivery : تسليم للمندوب
  out_for_delivery --> delivered : تأكيد التسليم
  delivered --> [*]
```

الحالات `new` و `pending_insurance` و `allocating` و `cancelled` و `returned` معرّفة في الأنواع، ومفيش زرار بيوصل ليها أو بيطلع منها.

## 15. State — مطالبة التأمين

```mermaid
stateDiagram-v2
  [*] --> pending_review
  pending_review --> approved : موافقة
  pending_review --> needs_info : استكمال مع سبب
  pending_review --> rejected : رفض مع سبب
  under_review --> approved
  under_review --> needs_info
  under_review --> rejected
  needs_info --> approved
  needs_info --> rejected
  approved --> [*]
  rejected --> [*]
```

> الواجهة بتسمح بتغيير القرار من أي حالة. الـ backend لازم يقفل `approved` و `rejected`.

## 16. State — تحويل المخزون

```mermaid
stateDiagram-v2
  [*] --> pending_approval : إنشاء
  pending_approval --> approved : اعتماد
  approved --> in_transit : شحن
  in_transit --> received : استلام
  received --> [*]
```

> `rejected` معرّفة ومفيش زرار ليها. الأرصدة المفروض تتحجز عند الاعتماد وتتنقل عند الاستلام.

## 17. ERD المقترح

```mermaid
erDiagram
  USER ||--o{ ADDRESS : "has"
  USER ||--o{ ORDER : "places"
  USER ||--o{ REMINDER : "sets"
  USER ||--o{ INSURANCE_CLAIM : "submits"
  ROLE ||--o{ STAFF : "assigned to"
  BRANCH ||--o{ STAFF : "employs"
  BRANCH ||--o{ INVENTORY : "stocks"
  PRODUCT ||--o{ INVENTORY : "stocked as"
  CATEGORY ||--o{ PRODUCT : "groups"
  BRAND ||--o{ PRODUCT : "makes"
  ORDER ||--|{ ORDER_ITEM : "contains"
  PRODUCT ||--o{ ORDER_ITEM : "ordered in"
  BRANCH ||--o{ ORDER : "fulfils"
  ORDER_ITEM }o--o| PRESCRIPTION : "covered by"
  STAFF ||--o{ PRESCRIPTION : "reviews"
  ORDER |o--o| INSURANCE_CLAIM : "covered by"
  INSURANCE_PROVIDER ||--o{ INSURANCE_CLAIM : "receives"
  BRANCH ||--o{ STOCK_TRANSFER : "sends"
  STOCK_TRANSFER ||--|{ TRANSFER_ITEM : "contains"
  PRODUCT ||--o{ TRANSFER_ITEM : "moved in"
  COUPON ||--o{ ORDER : "applied to"
  BRANCH ||--o{ POS_BATCH : "imports"
  STAFF ||--o{ AUDIT_ENTRY : "writes"

  USER {
    string id PK
    string name
    string phone UK
    string email
  }
  PRODUCT {
    string id PK
    string sku UK
    string barcode UK
    string name_ar
    string name_en
    decimal cost_price
    decimal sale_price
    string dispensing
    string status
  }
  INVENTORY {
    string branch_id FK
    string product_id FK
    int physical_qty
    int reserved_qty
    int min_threshold
    string batch_number
    date expiry_date
  }
  ORDER {
    string id PK
    string order_number UK
    string status
    string payment_method
    decimal total
    decimal delivery_fee
  }
  PRESCRIPTION {
    string id PK
    string file_url
    string status
    string rejection_reason
  }
  INSURANCE_CLAIM {
    string id PK
    string reference UK
    string card_number
    string status
    string review_note
  }
```
