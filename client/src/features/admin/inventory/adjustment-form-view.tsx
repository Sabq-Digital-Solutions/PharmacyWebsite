"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCheck, Save, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useForm, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import { SelectField, TextareaField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, SummaryRow } from "@/features/admin/forms/form-page";
import {
  canApproveStock,
  INITIAL_ADJUSTMENTS,
  INVENTORY_PATH,
  type StockAdjustment,
} from "@/features/admin/inventory/inventory-shared";
import { Link, useRouter } from "@/i18n/navigation";
import type { AdminInventoryRecord } from "@/types/admin";

const ADJUSTMENTS_TAB = `${INVENTORY_PATH}?tab=adjustments`;
const REASONS = ["تالف", "منتهي الصلاحية", "فرق جرد", "خطأ إدخال", "أخرى"];

function makeAdjustmentSchema(inventory: AdminInventoryRecord[]) {
  return z
    .object({
      locationId: z.string().min(1, "required"),
      inventoryId: z.string().min(1, "required"),
      type: z.enum(["increase", "decrease"]),
      quantity: z
        .string()
        .refine((value) => Number.isInteger(Number(value)) && Number(value) > 0, "positiveNumber"),
      reason: z.string().min(1, "required"),
      reference: z.string().trim(),
      explanation: z.string().trim().min(5, "minLength"),
    })
    .superRefine((data, ctx) => {
      const physical = inventory.find((r) => r.id === data.inventoryId)?.physicalQty ?? 0;
      if (data.type === "decrease" && Number(data.quantity) > physical) {
        ctx.addIssue({ code: "custom", path: ["quantity"], message: "exceedsAvailable" });
      }
    });
}

type AdjustmentValues = z.infer<ReturnType<typeof makeAdjustmentSchema>>;

export function AdminAdjustmentFormView() {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const recordId = useSearchParams().get("record");
  const { inventory, branches, adjustStock, staff } = useAdmin();
  const [, setAdjustments] = useAdminState<StockAdjustment[]>("inventory.adjustments", INITIAL_ADJUSTMENTS);
  const preset = inventory.find((r) => r.id === recordId);
  const form = useForm<AdjustmentValues>({
    resolver: zodResolver(makeAdjustmentSchema(inventory)),
    defaultValues: {
      locationId: preset?.locationId ?? branches[0]?.id ?? "",
      inventoryId: preset?.id ?? "",
      type: "decrease",
      quantity: "1",
      reason: REASONS[0],
      reference: "",
      explanation: "",
    },
  });
  const { control } = form;

  const save = (values: AdjustmentValues, status: StockAdjustment["status"]) => {
    const record = inventory.find((r) => r.id === values.inventoryId);
    if (!record) return;
    const delta = values.type === "increase" ? Number(values.quantity) : -Number(values.quantity);
    if (status === "executed") adjustStock(record.id, delta, `${values.reason} — ${values.explanation}`);
    setAdjustments((prev) => [
      {
        id: `adj-${prev.length + 1}`,
        reference: values.reference || `ADJ-2026-${String(prev.length + 1).padStart(3, "0")}`,
        inventoryId: record.id,
        productName: record.productName,
        locationName: record.locationName,
        delta,
        reason: values.reason,
        explanation: values.explanation,
        createdBy: staff.name,
        status,
      },
      ...prev,
    ]);
    toast.success(
      status === "draft"
        ? isAr ? "تم حفظ التسوية كمسودة" : "Adjustment saved as draft"
        : status === "pending_approval"
          ? isAr ? "تم إرسال التسوية للموافقة" : "Adjustment sent for approval"
          : isAr ? "تمت تسوية الرصيد وتسجيلها بالتدقيق" : "Balance adjusted",
    );
    router.push(ADJUSTMENTS_TAB);
  };

  return (
    <AdminFormPage
      back={{ href: ADJUSTMENTS_TAB, label: isAr ? "العودة إلى التسويات" : "Back to adjustments" }}
      crumbs={[isAr ? "المخزون" : "Inventory", isAr ? "تسوية جديدة" : "New adjustment"]}
      title={isAr ? "إنشاء تسوية مخزون" : "Create a stock adjustment"}
      description={isAr ? "كل تسوية تتطلب سبباً وشرحاً وتُسجل في سجل التدقيق." : "Every adjustment needs a reason and is audited."}
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit((values) => save(values, "pending_approval"))}
      footer={
        <>
          <Button type="submit">
            <Send />
            {isAr ? "إرسال للموافقة" : "Send for approval"}
          </Button>
          {canApproveStock(staff.role) ? (
            <Button type="button" variant="success" onClick={form.handleSubmit((values) => save(values, "executed"))}>
              <CheckCheck />
              {isAr ? "تنفيذ مباشر" : "Apply now"}
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={form.handleSubmit((values) => save(values, "draft"))}>
            <Save />
            {isAr ? "حفظ كمسودة" : "Save draft"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={ADJUSTMENTS_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
      aside={<QuantityPanel control={control} />}
    >
      <FormSection title={isAr ? "بيانات التسوية" : "Adjustment details"} className="md:grid-cols-2">
        <SelectField control={control} name="locationId" required label={isAr ? "الموقع" : "Location"} options={branches.map((b) => ({ value: b.id, label: b.name }))} />
        <ProductSelect control={control} />
        <BatchInfo control={control} />
        <SelectField
          control={control}
          name="type"
          label={isAr ? "نوع التسوية" : "Type"}
          options={[
            { value: "decrease", label: isAr ? "خصم من الرصيد" : "Decrease" },
            { value: "increase", label: isAr ? "إضافة إلى الرصيد" : "Increase" },
          ]}
        />
        <TextField control={control} name="quantity" required dir="ltr" inputMode="numeric" label={isAr ? "الكمية" : "Quantity"} />
        <SelectField control={control} name="reason" required label={isAr ? "السبب" : "Reason"} options={REASONS.map((value) => ({ value, label: value }))} />
        <TextField control={control} name="reference" dir="ltr" label={isAr ? "المرجع (اختياري)" : "Reference (optional)"} />
        <TextareaField control={control} name="explanation" required className="md:col-span-2" label={isAr ? "شرح إلزامي" : "Explanation"} />
      </FormSection>
    </AdminFormPage>
  );
}

function ProductSelect({ control }: { control: Control<AdjustmentValues> }) {
  const isAr = useLocale() === "ar";
  const { inventory } = useAdmin();
  const locationId = useWatch({ control, name: "locationId" });
  return (
    <SelectField
      control={control}
      name="inventoryId"
      required
      label={isAr ? "المنتج" : "Product"}
      placeholder={isAr ? "اختر الصنف من الموقع" : "Choose a product at this location"}
      options={inventory
        .filter((r) => r.locationId === locationId)
        .map((r) => ({ value: r.id, label: r.productName }))}
    />
  );
}

function useSelectedRecord(control: Control<AdjustmentValues>) {
  const { inventory } = useAdmin();
  const [locationId, inventoryId] = useWatch({ control, name: ["locationId", "inventoryId"] });
  return inventory.find((r) => r.id === inventoryId && r.locationId === locationId);
}

function BatchInfo({ control }: { control: Control<AdjustmentValues> }) {
  const isAr = useLocale() === "ar";
  const record = useSelectedRecord(control);
  return (
    <div className="flex flex-col justify-center gap-1 rounded-lg bg-muted/40 p-3 text-xs">
      <span className="text-muted-foreground">{isAr ? "التشغيلة والصلاحية" : "Batch and expiry"}</span>
      <span dir="ltr" className="font-mono font-bold text-primary">
        {record ? `${record.batchNumber} • ${record.expiryDate}` : "—"}
      </span>
    </div>
  );
}

function QuantityPanel({ control }: { control: Control<AdjustmentValues> }) {
  const isAr = useLocale() === "ar";
  const record = useSelectedRecord(control);
  const [type, quantity] = useWatch({ control, name: ["type", "quantity"] });
  const delta = (type === "increase" ? 1 : -1) * (Number(quantity) || 0);
  return (
    <Card className="gap-2 p-4">
      <h2 className="text-sm font-bold text-primary">{isAr ? "أثر التسوية على الرصيد" : "Effect on the balance"}</h2>
      <SummaryRow label={isAr ? "قبل" : "Before"}>{record?.physicalQty ?? "—"}</SummaryRow>
      <SummaryRow label={isAr ? "التسوية" : "Adjustment"}>
        <span dir="ltr">{delta > 0 ? `+${delta}` : delta}</span>
      </SummaryRow>
      <SummaryRow label={isAr ? "بعد" : "After"}>{record ? record.physicalQty + delta : "—"}</SummaryRow>
    </Card>
  );
}
