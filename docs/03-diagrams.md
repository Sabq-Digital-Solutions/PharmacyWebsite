# Diagrams — صيدليات آل عمران

> **الإصدار 2.0 — 2026-12-29** • المخططات بصيغة Mermaid (بتظهر على GitHub وفي VS Code بإضافة Mermaid).
> بتوصف **اللي موجود فعلاً** في مرحلة الفرونت اند بالداتا الثابتة. **الخط المتقطع أو كلمة "ناقص"** معناها إن الجزء ده لسه مش منفذ.

المستندات المرتبطة: [Business Analysis](01-business-analysis.md) • [SRS](02-srs.md) • [Design System](04-design-system.md)

## الفهرس

**نظرة عامة**
1. [المعمارية الحالية](#1-المعمارية-الحالية)
2. [خريطة الصفحات](#2-خريطة-الصفحات)

**Use Cases**

3. [الموقع](#3-use-case--الموقع)
4. [لوحة التحكم](#4-use-case--لوحة-التحكم)

**User Activity**

5. [رحلة الطلب في الموقع](#5-activity--رحلة-الطلب-في-الموقع)
6. [طلبات الروشتة والتأمين](#6-activity--طلبات-الروشتة-والتأمين)
7. [دخول الموظف](#7-activity--دخول-الموظف)
8. [مراجعة الطلب في اللوحة](#8-activity--مراجعة-الطلب-في-اللوحة)
9. [تحويل المخزون](#9-activity--تحويل-المخزون)
10. [استيراد مبيعات POS](#10-activity--استيراد-مبيعات-pos)
11. [العروض والمحتوى](#11-activity--العروض-والمحتوى)

**Data Flow**

12. [DFD Level 0](#12-dfd-level-0)
13. [DFD Level 1 — الموقع](#13-dfd-level-1--الموقع)
14. [DFD Level 1 — لوحة التحكم](#14-dfd-level-1--لوحة-التحكم)

**Sequence**

15. [Checkout](#15-sequence--checkout)
16. [الحماية على صفحات اللوحة](#16-sequence--الحماية-على-صفحات-اللوحة)
17. [طلب بروشتة بعد الربط بالـ backend](#17-sequence--طلب-بروشتة-بعد-الربط-بالـ-backend)

**State**

18. [طلب الموقع](#18-state--طلب-الموقع)
19. [طلب اللوحة](#19-state--طلب-اللوحة)
20. [مطالبة التأمين](#20-state--مطالبة-التأمين)
21. [تحويل المخزون](#21-state--تحويل-المخزون)
22. [العرض والكوبون](#22-state--العرض-والكوبون)

**البيانات**

23. [ERD المقترح](#23-erd-المقترح)

---

## 1. المعمارية الحالية

```mermaid
flowchart TB
  U["العميل"] --> SF
  S["موظف الصيدلية"] --> LG
  subgraph Browser["المتصفح"]
    SF["صفحات الموقع"] <--> SS["StorefrontProvider<br/>سلة ومفضلة وطلبات وعناوين وإشعارات"]
    LG["admin-auth"] --> AD["صفحات اللوحة"]
    AD <--> AS["AdminProvider<br/>بيانات الوحدات وسجل التدقيق"]
  end
  subgraph Next["Next.js 16"]
    PX["proxy.ts<br/>اللغة وحماية admin"]
    NA["NextAuth<br/>mock + JWT فيه الدور"]
    RS["requireStaff + صلاحية الوحدة<br/>على السيرفر"]
  end
  SF --> PX
  AD --> PX
  PX --> NA
  AD --> RS --> NA
  SS --- D1["seed.ts"]
  AS --- D2["admin-seed.ts"]
  NA --- D3["staff-seed.ts"]
  SS -. "ناقص: لا يوجد ربط" .- AS
  SS -. "ناقص" .-> API["Node.js API + MySQL"]
  AS -. "ناقص" .-> API
```

> كل البيانات في الذاكرة: أي reload للصفحة بيرجّعها لحالة الـ seed.

## 2. خريطة الصفحات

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

  SA["admin-auth"] --> sa1["login"]
  SA --> sa2["forgot-password → otp → reset-password → reset-success"]
  SA --> sa3["session-expired / account-locked"]
  sa1 --> ADM["admin"]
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
    u1(["تصفح وبحث وفلترة"])
    u2(["إدارة السلة والمفضلة"])
    u3(["إتمام طلب"])
    u4(["رفع روشتة"])
    u5(["طلب تأمين"])
    u6(["تتبع طلب"])
    u7(["تواصل معنا"])
    u8(["تسجيل ودخول واستعادة كلمة المرور"])
    u9(["إدارة العناوين والملف الشخصي"])
    u10(["تذكيرات الأدوية"])
    u11(["سجل الطلبات وإعادة الطلب"])
    u12(["متابعة الإشعارات"])
    u13(["المساعد الصيدلي"])
  end
  G --- u1
  G --- u2
  G --- u3
  G --- u4
  G --- u5
  G --- u6
  G --- u7
  G --- u8
  G --- u13
  R --- u9
  R --- u10
  R --- u11
  R --- u12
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
    a2(["العروض والكوبونات"])
    a3(["المحتوى"])
    a4(["الإعدادات"])
    a5(["الفروع"])
    a6(["POS"])
    a7(["التقارير"])
    a8(["المنتجات"])
    a9(["المخزون والجرد والتحويلات"])
    a10(["الطلبات والإسناد والإلغاء"])
    a11(["اعتماد أو رفض الروشتة"])
    a12(["العملاء والتأمين والمتابعة"])
    a13(["مركز الإشعارات"])
  end
  OW --- a1
  OW --- a2
  OW --- a3
  OW --- a4
  OW -. "كل وحدات المدير" .-> MG
  MG --- a5
  MG --- a6
  MG --- a7
  MG --- a8
  MG --- a9
  MG --- a10
  MG --- a11
  MG --- a12
  MG --- a13
  PH --- a8
  PH --- a9
  PH --- a10
  PH --- a11
  PH --- a13
  IN --- a8
  IN --- a9
  IN --- a13
  CS --- a10
  CS --- a12
  CS --- a13
```

> قواعد وقنوات وقوالب الإشعارات (tabs الإعداد) للمالك فقط.

## 5. Activity — رحلة الطلب في الموقع

```mermaid
flowchart TD
  A(["بداية"]) --> B["تصفح أو بحث"]
  B --> C{"المنتج متوفر؟"}
  C -- "لا" --> B
  C -- "أيوه" --> D["أضف للسلة<br/>الكمية لا تزيد عن المخزون"]
  D --> E{"فيه صنف محتاج روشتة؟"}
  E -- "أيوه" --> F["رفع الروشتة"]
  F --> G{"صورة أو PDF حتى 5MB؟"}
  G -- "لا" --> F
  G -- "أيوه" --> H
  E -- "لا" --> H["checkout: البيانات والعنوان والدفع"]
  H --> I{"البيانات صحيحة والشروط متوافق عليها؟"}
  I -- "لا" --> H
  I -- "أيوه" --> J{"كل أصناف Rx ليها روشتة؟"}
  J -- "لا" --> F
  J -- "أيوه" --> K{"الطلب فيه Rx؟"}
  K -- "أيوه" --> L["pending_review"]
  K -- "لا" --> M["processing"]
  L --> N["إشعار للعميل ورقم طلب ALM"]
  M --> N
  N -. "ناقص: الطلب لا يصل للوحة" .-> O(["مراجعة الصيدلي والتجهيز"])
```

## 6. Activity — طلبات الروشتة والتأمين

```mermaid
flowchart TD
  A(["العميل يختار الخدمة"]) --> T{"روشتة ولا تأمين؟"}
  T -- "روشتة" --> R1["الاسم والموبايل وملاحظات"]
  R1 --> R2["رفع صورة الروشتة"]
  T -- "تأمين" --> I1["الجهة ورقم الكارنيه ونوع الطلب والبيانات"]
  I1 --> I2["رفع الكارنيه والمستندات"]
  R2 --> V{"البيانات كاملة وصحيحة؟"}
  I2 --> V
  V -- "لا" --> E["رسالة خطأ على الفورم"] --> T
  V -- "أيوه" --> REF["رقم مرجع RX أو INS"]
  REF --> NT["إشعار في صفحة الإشعارات"]
  NT -. "ناقص: الطلب لا يصل للوحة" .-> Q(["طابور المراجعة"])
```

## 7. Activity — دخول الموظف

```mermaid
flowchart TD
  A(["فتح أي صفحة admin"]) --> B{"session بدور موظف؟"}
  B -- "لا" --> C["admin-auth/login مع callbackUrl"]
  C --> D{"حساب موظف وكلمة مرور صحيحة؟"}
  D -- "لا" --> E["رسالة بيانات غير صحيحة"] --> C
  D -- "أيوه" --> F["الرجوع للصفحة المطلوبة"]
  B -- "أيوه" --> G
  F --> G{"الدور مسموح له بالوحدة؟"}
  G -- "لا" --> H["شاشة غير مصرح + الأقسام المتاحة"]
  G -- "أيوه" --> I["عرض الوحدة"]
  I --> J["تسجيل خروج"] --> C
```

## 8. Activity — مراجعة الطلب في اللوحة

```mermaid
flowchart TD
  A(["طلب جديد في اللوحة"]) --> B{"محتاج روشتة؟"}
  B -- "أيوه" --> C["طابور مراجعة الصيدلي"]
  C --> D{"القرار"}
  D -- "اعتماد" --> P["preparing"]
  D -- "رفض + سبب" --> X(["cancelled"])
  B -- "لا" --> E{"الأصناف في أكتر من فرع؟"}
  E -- "أيوه" --> F["consolidating"] --> P
  E -- "لا" --> P
  P --> G["تسليم للمندوب"] --> H["out_for_delivery"] --> I["تأكيد التسليم"] --> J(["delivered"])
  P -. "إلغاء + سبب" .-> X
  H -. "إلغاء + سبب" .-> X
```

## 9. Activity — تحويل المخزون

```mermaid
flowchart TD
  A(["طلب تحويل: من، إلى، صنف، كمية"]) --> B{"الكمية من 1 للمتاح<br/>والمصدر غير الوجهة؟"}
  B -- "لا" --> A
  B -- "أيوه" --> C["pending_approval"]
  C --> D["اعتماد"] --> E["صرف وبدء النقل"]
  E --> F{"رصيد المصدر يكفي؟"}
  F -- "لا" --> G["رسالة خطأ ويفضل approved"]
  F -- "أيوه" --> H["خصم من المصدر: in_transit"]
  H --> I["تأكيد الاستلام"] --> J["إضافة لرصيد الوجهة: received"]
  J --> K(["تسجيل في سجل التدقيق"])
```

## 10. Activity — استيراد مبيعات POS

```mermaid
flowchart TD
  A(["اختيار الفرع"]) --> B["اختيار ملف csv أو xlsx"]
  B --> C["مطابقة الأعمدة"]
  C --> D["التحقق ومنع تكرار الإيصالات"]
  D --> E["ترحيل: batch جديد"]
  E --> F{"فيه سجلات فاشلة؟"}
  F -- "أيوه" --> G["مراجعة الباركود وحل السجل"]
  F -- "لا" --> H(["المطابقة والتقارير"])
  G --> H
```

> قراءة الملف ونتيجة التحقق **محاكاة** بأرقام ثابتة، مفيش parsing فعلي.

## 11. Activity — العروض والمحتوى

```mermaid
flowchart TD
  subgraph Offers["العروض — Owner"]
    A["إنشاء عرض: العنوان والكود ونوع وقيمة الخصم<br/>والحد الأدنى وحد الاستخدام والقناة والتواريخ"] --> B{"الكود جديد والقيم صحيحة؟"}
    B -- "لا" --> A
    B -- "أيوه" --> C["pending_approval + كوبون scheduled"]
    C --> D["اعتماد"] --> E["العرض active والكوبون active"]
    E -. "ناقص: الكوبون لا يطبق في checkout" .-> F["خصم على طلب الموقع"]
  end
  subgraph CMS["المحتوى — Owner"]
    G["بانر: العنوان والموضع والصورة والتواريخ والزرار"] --> H["حفظ في قائمة البانرات"]
    I["رفع وسائط: ملف صورة واسم ووصف"] --> J["مكتبة الوسائط"]
    K["تعديل صفحة ثابتة: SEO والنص"] --> L["حفظ"]
    H -. "ناقص: الموقع لا يقرأ من اللوحة" .-> M["واجهة الموقع"]
    L -. "ناقص" .-> M
  end
```

## 12. DFD Level 0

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

## 13. DFD Level 1 — الموقع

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
  D5[("D5 notifications")]
  D1 --> P1 --> CU
  D1 -- "المخزون المتاح" --> P2
  CU -- "صنف وكمية وروشتة" --> P2 <--> D2
  D2 --> P3
  CU -- "بيانات وعنوان ودفع" --> P3 --> D3
  P3 -- "إشعار بالطلب" --> D5
  D3 -- "حالة وتفاصيل" --> CU
  CU -- "روشتة أو تأمين" --> P4 -- "إشعار برقم المرجع" --> D5
  D5 --> CU
  CU <--> P5 <--> D4
  D4 -- "عنوان محفوظ" --> P3
```

> رسائل "تواصل معنا" وملفات الرفع نفسها **مش بتتخزن** (محتاجة backend).

## 14. DFD Level 1 — لوحة التحكم

```mermaid
flowchart LR
  ST["الموظف"]
  P1(("2.1 الكتالوج"))
  P2(("2.2 المخزون"))
  P3(("2.3 الطلبات"))
  P4(("2.4 العملاء والتأمين"))
  P5(("2.5 الفروع و POS"))
  P6(("2.6 المستخدمين"))
  P7(("2.7 العروض والمحتوى"))
  P8(("2.8 الإشعارات والإعدادات"))
  D1[("products / categories / brands")]
  D2[("inventory / transfers / counts")]
  D3[("orders / refunds")]
  D4[("customers / claims / followUps")]
  D5[("branches / posBatches / posConfig")]
  D6[("users / roles")]
  D7[("offers / coupons / banners / pages / media")]
  D8[("rules / templates / settings")]
  AU[("auditLog")]
  ST --> P1 <--> D1
  ST --> P2 <--> D2
  ST --> P3 <--> D3
  ST --> P4 <--> D4
  ST --> P5 <--> D5
  ST --> P6 <--> D6
  ST --> P7 <--> D7
  ST --> P8 <--> D8
  D5 -- "أسماء الفروع" --> P2
  D1 -- "التصنيف والماركة" --> P1
  P1 --> AU
  P2 --> AU
  P3 --> AU
  P4 --> AU
  P5 --> AU
  P6 --> AU
  P7 --> AU
  AU -- "سجل النشاط" --> ST
```

> إعدادات 2.8 بتتحفظ من غير تسجيل في `auditLog`، وكمان تعديلات البانرات والصفحات.

## 15. Sequence — Checkout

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
    S->>S: إضافة إشعار بالطلب
    S-->>V: رقم طلب ALM
    V->>S: clearCart
    V-->>C: شاشة التأكيد
  end
```

## 16. Sequence — الحماية على صفحات اللوحة

```mermaid
sequenceDiagram
  actor U as المستخدم
  participant P as proxy.ts
  participant A as NextAuth
  participant Pg as صفحة admin
  U->>P: GET admin/inventory
  P->>A: قراءة الـ JWT
  alt مش موظف
    P-->>U: 307 إلى admin-auth/login مع callbackUrl
  else موظف
    P->>Pg: تمرير الطلب
    Pg->>A: requireStaff
    Pg->>Pg: canAccessModule حسب الدور
    alt غير مسموح
      Pg-->>U: شاشة غير مصرح
    else مسموح
      Pg-->>U: الوحدة
    end
  end
```

## 17. Sequence — طلب بروشتة بعد الربط بالـ backend

**مقترح** — مش منفذ.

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

## 18. State — طلب الموقع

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

## 19. State — طلب اللوحة

الانتقالات **الموجودة فعلاً** في الواجهة.

```mermaid
stateDiagram-v2
  [*] --> pending_pharmacist
  [*] --> consolidating
  pending_pharmacist --> preparing : اعتماد الوصفة
  pending_pharmacist --> cancelled : رفض مع سبب
  consolidating --> preparing : اكتمال التجميع
  consolidating --> cancelled : إلغاء مع سبب
  preparing --> out_for_delivery : تسليم للمندوب
  preparing --> cancelled : إلغاء مع سبب
  out_for_delivery --> delivered : تأكيد التسليم
  out_for_delivery --> cancelled : إلغاء مع سبب
  delivered --> [*]
  cancelled --> [*]
```

> `new` و `pending_insurance` و `allocating` بيتلغوا بس ومفيش زرار يقدّمهم. `returned` معرّفة ومفيش طريقة توصل ليها.

## 20. State — مطالبة التأمين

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

## 21. State — تحويل المخزون

```mermaid
stateDiagram-v2
  [*] --> pending_approval : إنشاء
  pending_approval --> approved : اعتماد
  approved --> in_transit : صرف وخصم من المصدر
  in_transit --> received : استلام وإضافة للوجهة
  received --> [*]
```

> `rejected` معرّفة ومفيش زرار ليها. التحويلات الموجودة في الـ seed مش مربوطة بسجل مخزون، فحركتها مبتغيّرش الأرصدة.

## 22. State — العرض والكوبون

```mermaid
stateDiagram-v2
  [*] --> pending_approval : إنشاء عرض
  pending_approval --> active : اعتماد
  active --> [*]
  state "كوبون" as C {
    [*] --> scheduled : مع العرض
    scheduled --> live : اعتماد العرض
    [*] --> live : توليد دفعة
    live --> expired : إيقاف
    expired --> live : تفعيل
  }
```

> `live` هي `active` في الكود. انتهاء الصلاحية بالتاريخ **ناقص** (محتاج backend).

## 23. ERD المقترح

```mermaid
erDiagram
  USER ||--o{ ADDRESS : "has"
  USER ||--o{ ORDER : "places"
  USER ||--o{ REMINDER : "sets"
  USER ||--o{ NOTIFICATION : "receives"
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
  OFFER ||--o{ COUPON : "issues"
  COUPON ||--o{ ORDER : "applied to"
  BRANCH ||--o{ POS_BATCH : "imports"
  STAFF ||--o{ AUDIT_ENTRY : "writes"

  USER {
    string id PK
    string name
    string phone UK
    string email
  }
  STAFF {
    string id PK
    string email UK
    string role
    string status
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
    string status_reason
    string payment_method
    decimal total
    decimal delivery_fee
  }
  COUPON {
    string code UK
    string discount_type
    decimal discount_value
    decimal min_order
    int usage_limit
    date valid_until
    string status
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
