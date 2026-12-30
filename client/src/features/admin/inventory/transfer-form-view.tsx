"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCheck, Plus, Save, Send, Trash2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useFieldArray, useForm, useFormState, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAdmin } from "@/features/admin/admin-context";
import { SelectField, TextareaField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection } from "@/features/admin/forms/form-page";
import { canApproveStock, INVENTORY_PATH } from "@/features/admin/inventory/inventory-shared";
import { Link, useRouter } from "@/i18n/navigation";
import type { AdminInventoryRecord, AdminTransferStatus } from "@/types/admin";

const TRANSFERS_TAB = `${INVENTORY_PATH}?tab=transfers`;
const UNITS = ["علبة", "شريط", "زجاجة", "عبوة"];
const TYPES = ["تعويض نواقص", "إعادة توازن بين الفروع", "مرتجع للمخزن المركزي"];

function makeTransferSchema(inventory: AdminInventoryRecord[]) {
  return z
    .object({
      transferType: z.string().min(1, "required"),
      fromId: z.string().min(1, "required"),
      toId: z.string().min(1, "required"),
      externalRef: z.string().trim(),
      scheduledOn: z.string().min(1, "required"),
      notes: z.string().trim(),
      lines: z
        .array(
          z.object({
            inventoryId: z.string(),
            units: z
              .string()
              .refine((value) => Number.isInteger(Number(value)) && Number(value) > 0, "positiveNumber"),
            unit: z.string(),
            notes: z.string().trim(),
          }),
        )
        .min(1, "selectOne"),
    })
    .superRefine((data, ctx) => {
      if (data.fromId === data.toId) {
        ctx.addIssue({ code: "custom", path: ["toId"], message: "differentLocations" });
      }
      data.lines.forEach((line, index) => {
        const available = inventory.find((r) => r.id === line.inventoryId)?.availableQty ?? 0;
        if (Number(line.units) > available) {
          ctx.addIssue({ code: "custom", path: ["lines", index, "units"], message: "exceedsAvailable" });
        }
      });
    });
}

type TransferValues = z.infer<ReturnType<typeof makeTransferSchema>>;

export function AdminTransferFormView() {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const { branches, inventory, createTransfer, staff } = useAdmin();
  const warehouse = branches.find((b) => b.type === "warehouse") ?? branches[0];
  // A stock record page can open this form for one product and destination.
  const params = useSearchParams();
  const presetTo = branches.find((b) => b.id === params.get("to") && b.id !== warehouse?.id);
  const presetStock = inventory.find(
    (r) => r.productId === params.get("product") && r.locationId === warehouse?.id && r.availableQty > 0,
  );
  const form = useForm<TransferValues>({
    resolver: zodResolver(makeTransferSchema(inventory)),
    defaultValues: {
      transferType: TYPES[0],
      fromId: warehouse?.id ?? "",
      toId: presetTo?.id ?? branches.find((b) => b.id !== warehouse?.id)?.id ?? "",
      externalRef: "",
      scheduledOn: "2026-12-30",
      notes: "",
      lines: presetStock ? [{ inventoryId: presetStock.id, units: "1", unit: UNITS[0], notes: "" }] : [],
    },
  });
  const { control } = form;

  const save = (values: TransferValues, status: AdminTransferStatus) => {
    const from = branches.find((b) => b.id === values.fromId);
    const to = branches.find((b) => b.id === values.toId);
    if (!from || !to) return;
    const lines = values.lines.map((line) => ({
      ...line,
      units: Number(line.units),
      productName: inventory.find((r) => r.id === line.inventoryId)?.productName ?? "",
    }));
    createTransfer({
      lines,
      fromLocation: from.name,
      toLocation: to.name,
      toLocationId: to.id,
      productName: lines[0].productName,
      inventoryId: lines[0].inventoryId,
      itemsCount: lines.length,
      totalUnits: lines.reduce((sum, line) => sum + line.units, 0),
      requestedBy: staff.name,
      notes: values.notes,
      transferType: values.transferType,
      externalRef: values.externalRef,
      scheduledOn: values.scheduledOn,
      status,
    });
    toast.success(
      status === "draft"
        ? isAr ? "تم حفظ التحويل كمسودة" : "Transfer saved as draft"
        : status === "approved"
          ? isAr ? "تم اعتماد التحويل وجاهز للصرف" : "Transfer approved for dispatch"
          : isAr ? "تم إرسال التحويل للموافقة" : "Transfer sent for approval",
    );
    router.push(TRANSFERS_TAB);
  };

  return (
    <AdminFormPage
      back={{ href: TRANSFERS_TAB, label: isAr ? "العودة إلى التحويلات" : "Back to transfers" }}
      crumbs={[isAr ? "المخزون" : "Inventory", isAr ? "تحويل جديد" : "New transfer"]}
      title={isAr ? "إنشاء تحويل مخزون" : "Create a stock transfer"}
      description={
        isAr
          ? "لا تتحرك الأرصدة إلا عند صرف الشحنة واستلامها."
          : "Balances move only when the shipment is dispatched and received."
      }
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit((values) => save(values, "pending_approval"))}
      footer={
        <>
          <Button type="submit">
            <Send />
            {isAr ? "إرسال للموافقة" : "Send for approval"}
          </Button>
          {canApproveStock(staff.role) ? (
            <Button type="button" variant="success" onClick={form.handleSubmit((values) => save(values, "approved"))}>
              <CheckCheck />
              {isAr ? "اعتماد ومتابعة الصرف" : "Approve and dispatch"}
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={form.handleSubmit((values) => save(values, "draft"))}>
            <Save />
            {isAr ? "حفظ كمسودة" : "Save draft"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={TRANSFERS_TAB}>{isAr ? "إلغاء والعودة" : "Cancel"}</Link>
          </Button>
        </>
      }
    >
      <FormSection title={isAr ? "بيانات التحويل" : "Transfer details"} className="md:grid-cols-3">
        <SelectField control={control} name="transferType" label={isAr ? "نوع التحويل" : "Type"} options={TYPES.map((value) => ({ value, label: value }))} />
        <SelectField control={control} name="fromId" required label={isAr ? "موقع المصدر" : "Source"} options={branches.map((b) => ({ value: b.id, label: b.name }))} />
        <SelectField control={control} name="toId" required label={isAr ? "الموقع الوجهة" : "Destination"} options={branches.map((b) => ({ value: b.id, label: b.name }))} />
        <TextField control={control} name="externalRef" dir="ltr" label={isAr ? "مرجع (اختياري)" : "Reference (optional)"} />
        <TextField control={control} name="scheduledOn" required type="date" dir="ltr" label={isAr ? "تاريخ التحويل" : "Date"} />
        <TextareaField control={control} name="notes" className="md:col-span-3" label={isAr ? "ملاحظات" : "Notes"} />
      </FormSection>

      <TransferLines control={control} />
    </AdminFormPage>
  );
}

function TransferLines({ control }: { control: Control<TransferValues> }) {
  const isAr = useLocale() === "ar";
  const t = useTranslations("validation");
  const { inventory } = useAdmin();
  const fromId = useWatch({ control, name: "fromId" });
  const { fields, append, remove, replace } = useFieldArray({ control, name: "lines" });
  const [query, setQuery] = React.useState("");

  // Lines belong to one source location, so they are dropped when it changes.
  React.useEffect(() => {
    const stale = fields.some(
      (line) => inventory.find((r) => r.id === line.inventoryId)?.locationId !== fromId,
    );
    if (stale) replace([]);
  }, [fromId, fields, inventory, replace]);

  const source = inventory.filter((r) => r.locationId === fromId);
  const q = query.trim().toLowerCase();
  const matches = source
    .filter((r) => !fields.some((line) => line.inventoryId === r.id))
    .filter((r) => !q || r.productName.toLowerCase().includes(q) || r.barcode.includes(q))
    .slice(0, 5);

  return (
    <FormSection title={isAr ? "أصناف التحويل" : "Items"}>
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label={isAr ? "بحث عن صنف" : "Search products"}
        placeholder={isAr ? "ابحث باسم المنتج أو الباركود..." : "Search by name or barcode..."}
      />
      <div className="flex flex-wrap gap-2">
        {matches.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            {isAr ? "لا توجد أصناف أخرى مطابقة في موقع المصدر." : "No other matching items at the source."}
          </p>
        ) : (
          matches.map((record) => (
            <Button
              key={record.id}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ inventoryId: record.id, units: "1", unit: UNITS[0], notes: "" })}
            >
              <Plus />
              {record.productName} ({record.availableQty})
            </Button>
          ))
        )}
      </div>

      {fields.map((line, index) => {
        const record = inventory.find((r) => r.id === line.inventoryId);
        return (
          <div key={line.id} className="grid gap-3 rounded-lg border border-border p-3 md:grid-cols-4">
            <div className="flex items-start justify-between gap-2 md:col-span-4">
              <div>
                <p className="text-sm font-bold text-primary">{record?.productName}</p>
                <p className="text-xs text-muted-foreground">
                  {isAr ? "باركود" : "Barcode"} <span dir="ltr">{record?.barcode}</span> •{" "}
                  {isAr ? "متاح" : "Available"} {record?.availableQty} • {isAr ? "تشغيلة" : "Batch"}{" "}
                  {record?.batchNumber} • {isAr ? "صلاحية" : "Expiry"} {record?.expiryDate}
                </p>
              </div>
              <Button type="button" variant="ghost" size="icon-sm" aria-label={isAr ? "حذف الصنف" : "Remove item"} onClick={() => remove(index)}>
                <Trash2 />
              </Button>
            </div>
            <TextField control={control} name={`lines.${index}.units`} required dir="ltr" inputMode="numeric" label={isAr ? "الكمية" : "Quantity"} />
            <SelectField control={control} name={`lines.${index}.unit`} label={isAr ? "الوحدة" : "Unit"} options={UNITS.map((value) => ({ value, label: value }))} />
            <TextField control={control} name={`lines.${index}.notes`} className="md:col-span-2" label={isAr ? "ملاحظات الصنف" : "Item notes"} />
          </div>
        );
      })}
      <LinesError control={control} translate={(key) => (t.has(key) ? t(key) : key)} />
    </FormSection>
  );
}

function LinesError({ control, translate }: { control: Control<TransferValues>; translate: (key: string) => string }) {
  const { errors } = useFormState({ control, name: "lines" });
  const message = errors.lines?.root?.message ?? errors.lines?.message;
  return <FieldError>{message ? translate(message) : undefined}</FieldError>;
}
