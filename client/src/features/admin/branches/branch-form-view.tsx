"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdmin } from "@/features/admin/admin-context";
import {
  CheckboxGroupField,
  RadioCardsField,
  SelectField,
  TextareaField,
  TextField,
} from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, RecordNotFound } from "@/features/admin/forms/form-page";
import { Link, useRouter } from "@/i18n/navigation";
import type { AdminBranch } from "@/types/admin";
import type { Locale } from "@/types/domain";

const BRANCHES_PATH = "/admin/branches";
const NO_MANAGER = "غير معيّن";
const SUEZ_DISTRICTS = ["حي السويس", "حي الأربعين", "حي فيصل", "حي الجناين", "حي عتاقة", "حي السلام", "بورتوفيق"];

const POS_SYSTEM_OPTIONS = [
  "لم يُحدد مزوّد بعد",
  "نظام POS خارجي (قابل للتهيئة)",
  "واجهة API قيد الاختبار",
  "استيراد ملفات فقط (Excel/CSV)",
  "مخزن مركزي (بدون POS)",
];

function makeBranchSchema(takenCodes: string[]) {
  return z.object({
    name: z.string().trim().min(3, "minLength"),
    code: z
      .string()
      .trim()
      .min(1, "required")
      .refine((value) => !takenCodes.includes(value), "duplicateValue"),
    type: z.enum(["branch", "warehouse"]),
    description: z.string().trim(),
    district: z.string().min(1, "required"),
    address: z.string().trim().min(5, "required"),
    mapsUrl: z
      .string()
      .trim()
      .refine((value) => value === "" || value.startsWith("https://"), "invalidUrl"),
    phone: z.string().trim().regex(/^0\d{8,10}$/, "invalidPhone"),
    altPhone: z
      .string()
      .trim()
      .refine((value) => value === "" || /^0\d{8,10}$/.test(value), "invalidPhone"),
    email: z
      .string()
      .trim()
      .refine((value) => value === "" || z.string().email().safeParse(value).success, "invalidEmail"),
    openTime: z.string().min(1, "required"),
    closeTime: z.string().min(1, "required"),
    workingDays: z.string(),
    status: z.enum(["active", "suspended", "inactive"]),
    manager: z.string(),
    posSystem: z.string(),
    minStockPolicy: z.string(),
    alerts: z.array(z.string()),
    notes: z.string().trim(),
  });
}

type BranchValues = z.infer<ReturnType<typeof makeBranchSchema>>;

export function AdminBranchCreateView() {
  return <BranchForm />;
}

export function AdminBranchEditView({ branchId }: { branchId: string }) {
  const isAr = useLocale() === "ar";
  const branch = useAdmin().branches.find((item) => item.id === branchId);
  if (!branch) {
    return (
      <RecordNotFound
        back={{ href: BRANCHES_PATH, label: isAr ? "العودة لإدارة الفروع" : "Back to branches" }}
      />
    );
  }
  return <BranchForm branch={branch} />;
}

function BranchForm({ branch }: { branch?: AdminBranch }) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const router = useRouter();
  const { branches, users, addBranch, updateBranch } = useAdmin();
  const [pending, setPending] = React.useState<BranchValues | null>(null);

  const schema = React.useMemo(
    () => makeBranchSchema(branches.filter((item) => item.id !== branch?.id).map((item) => item.code)),
    [branches, branch?.id],
  );

  const defaults: BranchValues = {
    name: branch?.name ?? "",
    code: branch?.code ?? `BR-SUZ-0${branches.length}`,
    type: branch?.type ?? "branch",
    description: branch?.description ?? "",
    district: branch?.district ?? SUEZ_DISTRICTS.find((d) => branch?.address.includes(d)) ?? (branch ? "حي السويس" : ""),
    address: branch?.address ?? "",
    mapsUrl: branch?.mapsUrl ?? "",
    phone: branch?.phone ?? "",
    altPhone: branch?.altPhone ?? "",
    email: branch?.email ?? "",
    openTime: branch?.openTime ?? "09:00",
    closeTime: branch?.closeTime ?? "23:00",
    workingDays: branch?.workingDays ?? "daily",
    status: branch?.status ?? "active",
    manager: branch?.manager ?? NO_MANAGER,
    posSystem: branch?.posSystem ?? POS_SYSTEM_OPTIONS[0],
    minStockPolicy: branch?.minStockPolicy ?? "per_product",
    alerts: branch?.alerts ?? ["low_stock", "pos_sync"],
    notes: branch?.notes ?? "",
  };

  const form = useForm<BranchValues>({ resolver: zodResolver(schema), defaultValues: defaults });
  const { control } = form;
  const { isDirty, isSubmitting } = form.formState;

  const commit = (values: BranchValues, draft = false) => {
    const record = { ...values, manager: values.manager, draft };
    if (branch) {
      updateBranch(branch.id, record);
      toast.success(isAr ? "تم تحديث بيانات الفرع" : "Branch updated");
    } else {
      addBranch({
        ...record,
        status: draft ? "inactive" : values.status,
        posStatus: "configuring",
        lastSyncAt: "—",
        webSales: 0,
        posSales: 0,
        posTransactions: 0,
        webOrders: 0,
        growthPct: 0,
        failedRecords: 0,
      });
      toast.success(
        draft
          ? isAr ? "تم حفظ الفرع كمسودة" : "Branch saved as draft"
          : isAr ? "تمت إضافة الفرع" : "Branch created",
      );
    }
    router.push(BRANCHES_PATH);
  };

  // Taking a branch out of service is confirmed before it is saved.
  const submit = (values: BranchValues) => {
    if (branch && values.status !== branch.status && values.status !== "active") setPending(values);
    else commit(values);
  };

  const listLabel = isAr ? "إدارة الفروع" : "Branches";
  const title = branch
    ? isAr
      ? `تعديل بيانات وإعدادات ${branch.name}`
      : `Edit ${branch.name}`
    : isAr
      ? "إضافة فرع جديد"
      : "Add new branch";

  const statusOptions = [
    { value: "active", label: isAr ? "نشط (Active)" : "Active", description: isAr ? "يعمل الفرع بشكل طبيعي." : "Operating normally." },
    { value: "suspended", label: isAr ? "موقوف مؤقتاً" : "Suspended", description: isAr ? "إيقاف مؤقت قابل للتهيئة." : "Temporary, configurable stop." },
    { value: "inactive", label: isAr ? "غير نشط (Inactive)" : "Inactive", description: isAr ? "يتطلب صلاحية المالك أو مدير النظام." : "Needs owner or system admin." },
  ];

  const hours = (
    <>
      <TextField control={control} name="openTime" type="time" dir="ltr" label={isAr ? "ساعة الفتح" : "Opens"} />
      <TextField control={control} name="closeTime" type="time" dir="ltr" label={isAr ? "ساعة الإغلاق" : "Closes"} />
      <SelectField
        control={control}
        name="workingDays"
        label={isAr ? "أيام العمل" : "Working days"}
        options={[
          { value: "daily", label: isAr ? "يومياً (السبت - الجمعة)" : "Daily (Sat–Fri)" },
          { value: "except_friday", label: isAr ? "السبت - الخميس" : "Saturday to Thursday" },
        ]}
      />
    </>
  );

  const alertsField = (
    <CheckboxGroupField
      control={control}
      name="alerts"
      label={isAr ? "تفضيلات إشعارات الفرع" : "Branch alerts"}
      optionsClassName="sm:grid-cols-1"
      options={[
        { value: "low_stock", label: isAr ? "تنبيهات نقص المخزون" : "Low stock" },
        { value: "expiry", label: isAr ? "إشعارات قرب انتهاء الصلاحية" : "Near expiry" },
        { value: "pos_sync", label: isAr ? "تنبيهات مزامنة POS" : "POS sync failures" },
        { value: "transfers", label: isAr ? "طلبات التحويل الواردة" : "Incoming transfers" },
      ]}
    />
  );

  return (
    <AdminFormPage
      back={{ href: BRANCHES_PATH, label: isAr ? "رجوع" : "Back" }}
      crumbs={[isAr ? "الرئيسية" : "Home", listLabel, branch ? (isAr ? "تعديل البيانات والإعدادات" : "Edit settings") : title]}
      title={title}
      description={
        branch
          ? isAr
            ? "تحديث المعلومات الأساسية، ساعات العمل، الحالة التشغيلية، وتفضيلات الإشعارات وفق الصلاحيات الممنوحة."
            : "Update details, hours, operating status and alert preferences."
          : isAr
            ? "إنشاء سجل فرع صيدلية أو مخزن مركزي جديد مع تحديد بيانات الموقع والتشغيل والإعدادات الخاصة بالفرع."
            : "Create a pharmacy branch or warehouse with its location, operation and settings."
      }
      notice={
        branch ? undefined : (
          <p className="text-xs text-muted-foreground">
            {isAr
              ? "الحقول المعلّمة بعلامة (*) إلزامية. تعيين مدير للفرع اختياري ويمكن إضافته لاحقاً من إدارة المستخدمين."
              : "Fields marked * are required. A manager is optional and can be assigned later."}
          </p>
        )
      }
      dirty={isDirty}
      onSubmit={form.handleSubmit(submit)}
      actions={
        <>
          <Button type="submit" disabled={isSubmitting}>
            <Save />
            {branch ? (isAr ? "حفظ التعديلات" : "Save changes") : isAr ? "حفظ الفرع" : "Save branch"}
          </Button>
          {branch ? null : (
            <Button
              type="button"
              variant="outline"
              onClick={form.handleSubmit((values) => commit(values, true))}
            >
              {isAr ? "حفظ كمسودة" : "Save draft"}
            </Button>
          )}
          <Button asChild variant="ghost">
            <Link href={BRANCHES_PATH}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
      aside={
        branch ? (
          <>
            <FormSection title={isAr ? "الحالة التشغيلية" : "Operating status"}>
              <RadioCardsField control={control} name="status" label={isAr ? "الحالة" : "Status"} options={statusOptions} />
            </FormSection>
            <FormSection title={isAr ? "تفضيلات الإشعارات" : "Alert preferences"}>{alertsField}</FormSection>
          </>
        ) : undefined
      }
    >
      <FormSection title={isAr ? "أ. المعلومات الأساسية" : "A. Basic information"} className="md:grid-cols-3">
        <TextField control={control} name="name" required label={isAr ? "اسم الفرع" : "Branch name"} placeholder="فرع السلام الجديد" />
        <TextField
          control={control}
          name="code"
          required
          dir="ltr"
          label={isAr ? "كود الفرع" : "Branch code"}
          description={isAr ? "يستخدم في التقارير والتحويلات" : "Used in reports and transfers"}
        />
        <SelectField
          control={control}
          name="type"
          required
          label={isAr ? "نوع الموقع" : "Location type"}
          options={[
            { value: "branch", label: isAr ? "فرع صيدلية" : "Pharmacy branch" },
            { value: "warehouse", label: isAr ? "مخزن مركزي" : "Central warehouse" },
          ]}
        />
        <TextareaField
          control={control}
          name="description"
          className="md:col-span-3"
          label={isAr ? "وصف الفرع (اختياري)" : "Description (optional)"}
          placeholder={isAr ? "وصف مختصر لنطاق خدمة الفرع أو ملاحظات تعريفية..." : "Service area or notes..."}
        />
      </FormSection>

      <FormSection title={isAr ? "ب. الموقع وبيانات التواصل" : "B. Location and contact"} className="md:grid-cols-3">
        <SelectField
          control={control}
          name="district"
          required
          label={isAr ? "المدينة / الحي (محافظة السويس)" : "District (Suez)"}
          placeholder={isAr ? "اختر الحي" : "Choose"}
          options={SUEZ_DISTRICTS.map((d) => ({ value: d, label: d }))}
        />
        <TextField
          control={control}
          name="address"
          required
          className="md:col-span-2"
          label={isAr ? "العنوان التفصيلي" : "Street address"}
          placeholder={isAr ? "مثال: الشارع الرئيسي، بجوار..." : "e.g. Main street, next to..."}
        />
        <TextField control={control} name="mapsUrl" dir="ltr" label={isAr ? "مرجع خرائط جوجل (اختياري)" : "Google Maps link (optional)"} placeholder="https://maps.google.com/?q=..." />
        <TextField control={control} name="phone" required dir="ltr" inputMode="tel" label={isAr ? "هاتف التواصل" : "Phone"} placeholder="0623381100" />
        <TextField control={control} name="altPhone" dir="ltr" inputMode="tel" label={isAr ? "هاتف بديل (اختياري)" : "Other phone (optional)"} placeholder="010xxxxxxxx" />
        <TextField control={control} name="email" dir="ltr" type="email" label={isAr ? "البريد الإلكتروني للفرع (اختياري)" : "Branch email (optional)"} placeholder="branch@alomran-rx.example" />
      </FormSection>

      <FormSection
        title={branch ? (isAr ? "ساعات العمل والملاحظات" : "Hours and notes") : isAr ? "ج. المعلومات التشغيلية" : "C. Operation"}
        className="md:grid-cols-3"
      >
        {hours}
        {branch ? null : (
          <SelectField
            control={control}
            name="status"
            label={isAr ? "الحالة التشغيلية" : "Operating status"}
            options={statusOptions.map(({ value, label }) => ({ value, label }))}
          />
        )}
        {branch ? (
          <TextareaField control={control} name="notes" className="md:col-span-3" label={isAr ? "ملاحظات الفرع التشغيلية" : "Operating notes"} />
        ) : null}
      </FormSection>

      <FormSection title={isAr ? "د. إعدادات وتكوين الفرع" : "D. Branch configuration"} className="md:grid-cols-3">
        <SelectField
          control={control}
          name="manager"
          label={isAr ? "تعيين مدير الفرع (اختياري)" : "Branch manager (optional)"}
          options={[
            { value: NO_MANAGER, label: isAr ? "بدون مدير معيّن حالياً" : "No manager yet" },
            ...Array.from(
              new Set([
                ...users.filter((u) => u.role === "manager" || u.role === "owner" || u.role === "pharmacist").map((u) => u.name),
                ...(branch && branch.manager !== NO_MANAGER ? [branch.manager] : []),
              ]),
            ).map((name) => ({ value: name, label: name })),
          ]}
        />
        <SelectField
          control={control}
          name="minStockPolicy"
          label={isAr ? "تفضيلات الحد الأدنى للمخزون" : "Low-stock preference"}
          options={[
            { value: "per_product", label: isAr ? "إعداد مخصص لكل منتج بالفرع (افتراضي)" : "Per product (default)" },
            { value: "uniform", label: isAr ? "حد موحد لكل المنتجات" : "Same for all products" },
          ]}
        />
        <SelectField
          control={control}
          name="posSystem"
          label={isAr ? "نظام نقاط البيع (POS)" : "POS system"}
          options={Array.from(new Set([...POS_SYSTEM_OPTIONS, defaults.posSystem])).map((name) => ({ value: name, label: name }))}
        />
        {branch ? null : (
          <>
            <div className="md:col-span-3">{alertsField}</div>
            <TextareaField
              control={control}
              name="notes"
              className="md:col-span-3"
              label={isAr ? "ملاحظات تشغيلية" : "Operating notes"}
              placeholder={isAr ? "ملاحظات داخلية لفريق التشغيل..." : "Internal notes..."}
            />
          </>
        )}
      </FormSection>

      <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? "تأكيد تغيير الحالة التشغيلية" : "Confirm status change"}</DialogTitle>
            <DialogDescription>
              {isAr
                ? "عند تغيير حالة الفرع إلى «غير نشط» أو «موقوف مؤقتاً»، تبقى قواعد التعامل مع الطلبات القائمة أو المخزون قابلة للتهيئة حسب سياسة التشغيل المعتمدة دون تطبيق تغييرات تلقائية غير مؤكدة."
                : "Open orders and stock stay as they are; nothing is changed automatically."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPending(null)}>
              {isAr ? "تراجع" : "Cancel"}
            </Button>
            <Button
              type="button"
              onClick={() => {
                if (pending) commit(pending);
                setPending(null);
              }}
            >
              {isAr ? "تأكيد التغيير" : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminFormPage>
  );
}
