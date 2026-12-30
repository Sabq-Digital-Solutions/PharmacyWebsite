"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Play, Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import { SelectField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection } from "@/features/admin/forms/form-page";
import {
  INITIAL_COUNTS,
  INVENTORY_PATH,
  type StockCountSession,
} from "@/features/admin/inventory/inventory-shared";
import { Link, useRouter } from "@/i18n/navigation";

const COUNTS_TAB = `${INVENTORY_PATH}?tab=counts`;

const countSchema = z
  .object({
    name: z.string().trim().min(3, "minLength"),
    locationId: z.string().min(1, "required"),
    scope: z.enum(["all", "category"]),
    category: z.string(),
    date: z.string().min(1, "required"),
    assignee: z.string().min(1, "required"),
  })
  .refine((data) => data.scope === "all" || data.category !== "", {
    path: ["category"],
    message: "required",
  });

type CountValues = z.infer<typeof countSchema>;

export function AdminCountFormView() {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const { branches, inventory, users, staff } = useAdmin();
  const [, setCounts] = useAdminState<StockCountSession[]>("inventory.counts", INITIAL_COUNTS);
  const form = useForm<CountValues>({
    resolver: zodResolver(countSchema),
    defaultValues: {
      name: "",
      locationId: branches[0]?.id ?? "",
      scope: "all",
      category: "",
      date: "2026-12-30",
      assignee: staff.name,
    },
  });
  const { control } = form;

  const save = (values: CountValues, status: "in_progress" | "draft") => {
    const location = branches.find((b) => b.id === values.locationId)?.name ?? "";
    const totalItems = inventory.filter(
      (r) => r.locationId === values.locationId && (values.scope === "all" || r.category === values.category),
    ).length;
    setCounts((prev) => [
      {
        id: `cnt-${prev.length + 10}`,
        code: `CNT-2026-0${85 + prev.length}`,
        name: values.name,
        location,
        scope: values.scope === "all" ? "جميع الأصناف النشطة" : values.category,
        countedItems: 0,
        totalItems,
        varianceUnits: 0,
        assignee: values.assignee,
        status,
        date: values.date,
      },
      ...prev,
    ]);
    toast.success(
      status === "draft"
        ? isAr ? "تم حفظ الجرد كمسودة" : "Count saved as draft"
        : isAr ? "تم بدء جلسة الجرد" : "Count session started",
    );
    router.push(COUNTS_TAB);
  };

  return (
    <AdminFormPage
      back={{ href: COUNTS_TAB, label: isAr ? "العودة إلى عمليات الجرد" : "Back to stock counts" }}
      crumbs={[isAr ? "المخزون" : "Inventory", isAr ? "جرد جديد" : "New count"]}
      title={isAr ? "إنشاء عملية جرد مخزون" : "Create a stock count"}
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit((values) => save(values, "in_progress"))}
      footer={
        <>
          <Button type="submit">
            <Play />
            {isAr ? "بدء تنفيذ الجرد" : "Start counting"}
          </Button>
          <Button type="button" variant="outline" onClick={form.handleSubmit((values) => save(values, "draft"))}>
            <Save />
            {isAr ? "حفظ كمسودة" : "Save draft"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={COUNTS_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
    >
      <FormSection title={isAr ? "بيانات الجرد" : "Count details"} className="md:grid-cols-2">
        <TextField control={control} name="name" required label={isAr ? "اسم عملية الجرد" : "Count name"} />
        <SelectField control={control} name="locationId" required label={isAr ? "الموقع" : "Location"} options={branches.map((b) => ({ value: b.id, label: b.name }))} />
        <SelectField
          control={control}
          name="scope"
          label={isAr ? "نطاق الجرد" : "Scope"}
          options={[
            { value: "all", label: isAr ? "جميع الأصناف" : "All items" },
            { value: "category", label: isAr ? "تصنيف محدد" : "One category" },
          ]}
        />
        <CategorySelect control={control} />
        <TextField control={control} name="date" required type="date" dir="ltr" label={isAr ? "تاريخ الجرد" : "Date"} />
        <SelectField
          control={control}
          name="assignee"
          required
          label={isAr ? "مسؤول فريق الجرد" : "Count lead"}
          options={Array.from(new Set([staff.name, ...users.map((u) => u.name)])).map((value) => ({ value, label: value }))}
        />
      </FormSection>
    </AdminFormPage>
  );
}

function CategorySelect({ control }: { control: Control<CountValues> }) {
  const isAr = useLocale() === "ar";
  const { inventory } = useAdmin();
  const scope = useWatch({ control, name: "scope" });
  return (
    <SelectField
      control={control}
      name="category"
      disabled={scope === "all"}
      label={isAr ? "التصنيف المستهدف" : "Target category"}
      placeholder={isAr ? "اختر التصنيف" : "Choose a category"}
      options={Array.from(new Set(inventory.map((r) => r.category))).map((value) => ({ value, label: value }))}
    />
  );
}
