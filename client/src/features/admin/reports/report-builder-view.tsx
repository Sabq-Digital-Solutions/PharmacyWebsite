"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import { CheckboxGroupField, SelectField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection } from "@/features/admin/forms/form-page";
import { Link } from "@/i18n/navigation";
import type { AdminBranch, AdminInventoryRecord, AdminOrder } from "@/types/admin";

const REPORTS_PATH = "/admin/reports";

/** Each source has its own dimensions and measures, so website, POS and stock never mix. */
const SOURCES = {
  website: {
    label: { ar: "مبيعات الموقع الإلكتروني (Website Sales)", en: "Website sales" },
    dimensions: {
      payment: { ar: "طريقة الدفع", en: "Payment method" },
      branch: { ar: "الفرع", en: "Branch" },
      date: { ar: "التاريخ", en: "Date" },
    },
    metrics: {
      total: { ar: "إجمالي المبيعات (EGP)", en: "Total sales (EGP)" },
      count: { ar: "عدد الطلبات", en: "Orders" },
    },
  },
  pos: {
    label: { ar: "مبيعات نقاط البيع (POS)", en: "POS sales" },
    dimensions: { branch: { ar: "الفرع", en: "Branch" } },
    metrics: { total: { ar: "إجمالي المبيعات (EGP)", en: "Total sales (EGP)" } },
  },
  inventory: {
    label: { ar: "أرصدة المخزون", en: "Inventory balances" },
    dimensions: {
      location: { ar: "الموقع", en: "Location" },
      category: { ar: "التصنيف", en: "Category" },
    },
    metrics: {
      total: { ar: "إجمالي الوحدات", en: "Units" },
      count: { ar: "عدد الأرصدة", en: "Stock records" },
    },
  },
} as const;

type Source = keyof typeof SOURCES;
type Label = { ar: string; en: string };

const builderSchema = z.object({
  name: z.string().trim().min(3, "minLength"),
  source: z.enum(["website", "pos", "inventory"]),
  dimension: z.string().min(1, "required"),
  metrics: z.array(z.string()).min(1, "selectOne"),
});

type ReportConfig = z.infer<typeof builderSchema>;

function buildRows(
  config: ReportConfig,
  data: { orders: AdminOrder[]; branches: AdminBranch[]; inventory: AdminInventoryRecord[] },
) {
  const entries: [string, number][] =
    config.source === "website"
      ? data.orders
          .filter((order) => order.status !== "cancelled" && order.status !== "returned")
          .map((order) => [
            config.dimension === "payment"
              ? order.paymentMethod === "cod" ? "الدفع عند الاستلام" : "بطاقة فيزا"
              : config.dimension === "branch"
                ? order.branchName
                : order.createdAt.slice(0, 10),
            order.total,
          ])
      : config.source === "pos"
        ? data.branches.filter((b) => b.type === "branch").map((b) => [b.name, b.posSales])
        : data.inventory.map((r) => [
            config.dimension === "location" ? r.locationName : r.category,
            r.physicalQty,
          ]);

  const groups = new Map<string, { total: number; count: number }>();
  for (const [key, value] of entries) {
    const group = groups.get(key) ?? { total: 0, count: 0 };
    groups.set(key, { total: group.total + value, count: group.count + 1 });
  }
  return [...groups].map(([key, group]) => ({ key, ...group }));
}

function useReportTable(control: Control<ReportConfig>) {
  const isAr = useLocale() === "ar";
  const { orders, branches, inventory } = useAdmin();
  const config = useWatch({ control }) as ReportConfig;
  const source = SOURCES[config.source];
  const dimensions: Record<string, Label> = source.dimensions;
  const metrics: Record<string, Label> = source.metrics;
  const text = (label: Label) => (isAr ? label.ar : label.en);
  const dimension = dimensions[config.dimension];
  const chosen = config.metrics.filter((key) => key in metrics) as ("total" | "count")[];
  const header = dimension ? [text(dimension), ...chosen.map((key) => text(metrics[key]))] : [];
  const rows = dimension
    ? buildRows(config, { orders, branches, inventory }).map((row) => [row.key, ...chosen.map((key) => row[key])])
    : [];
  return { header, rows };
}

export function AdminReportBuilderView() {
  const isAr = useLocale() === "ar";
  const [saved, setSaved] = useAdminState<ReportConfig[]>("reports.saved", []);
  const form = useForm<ReportConfig>({
    resolver: zodResolver(builderSchema),
    defaultValues: { name: "", source: "website", dimension: "payment", metrics: ["total", "count"] },
  });
  const { control } = form;

  const save = (values: ReportConfig) => {
    setSaved((prev) => [values, ...prev.filter((item) => item.name !== values.name)]);
    form.reset(values);
    toast.success(isAr ? "تم حفظ التقرير" : "Report saved");
  };

  return (
    <AdminFormPage
      back={{ href: REPORTS_PATH, label: isAr ? "العودة إلى التقارير" : "Back to reports" }}
      crumbs={[isAr ? "التقارير والتحليلات" : "Reports", isAr ? "منشئ التقارير" : "Report builder"]}
      title={isAr ? "منشئ التقارير المخصصة" : "Custom report builder"}
      description={
        isAr
          ? "تقارير مخصصة مع منع دمج المصادر غير المتوافقة واستبعاد مقاييس الربح والتكلفة غير المدعومة."
          : "Custom reports; incompatible sources are never mixed, and profit or cost measures are not available."
      }
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit(save)}
      actions={
        <>
          <Button type="submit">
            <Save />
            {isAr ? "حفظ التقرير" : "Save report"}
          </Button>
          <ExportButton control={control} validate={() => form.trigger()} />
          <Button asChild variant="ghost">
            <Link href={REPORTS_PATH}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
    >
      <div className="grid items-start gap-5 lg:grid-cols-5">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <ReportSettings control={control} onSourceChange={(source) => {
            form.setValue("dimension", Object.keys(SOURCES[source].dimensions)[0], { shouldDirty: true });
            form.setValue("metrics", Object.keys(SOURCES[source].metrics), { shouldDirty: true });
          }} />
          {saved.length > 0 ? (
            <FormSection title={isAr ? "التقارير المحفوظة" : "Saved reports"}>
              <div className="flex flex-wrap gap-2">
                {saved.map((item) => (
                  <Button key={item.name} type="button" variant="outline" size="sm" onClick={() => form.reset(item)}>
                    {item.name}
                  </Button>
                ))}
              </div>
            </FormSection>
          ) : null}
        </div>
        <Preview control={control} />
      </div>
    </AdminFormPage>
  );
}

function ReportSettings({
  control,
  onSourceChange,
}: {
  control: Control<ReportConfig>;
  onSourceChange: (source: Source) => void;
}) {
  const isAr = useLocale() === "ar";
  const sourceKey = useWatch({ control, name: "source" });
  const source = SOURCES[sourceKey];
  const text = (label: Label) => (isAr ? label.ar : label.en);
  const toOptions = (record: Record<string, Label>) =>
    Object.entries(record).map(([value, label]) => ({ value, label: text(label) }));

  return (
    <FormSection title={isAr ? "إعدادات التقرير" : "Report settings"}>
      <TextField control={control} name="name" required label={isAr ? "اسم التقرير" : "Report name"} />
      <SelectField
        control={control}
        name="source"
        label={isAr ? "مصدر البيانات (معزول لمنع التكرار)" : "Data source (isolated)"}
        onValueChange={(value) => onSourceChange(value as Source)}
        options={Object.entries(SOURCES).map(([value, item]) => ({ value, label: text(item.label) }))}
      />
      <SelectField
        control={control}
        name="dimension"
        label={isAr ? "التجميع حسب (Dimension)" : "Group by"}
        options={toOptions(source.dimensions)}
      />
      <CheckboxGroupField
        control={control}
        name="metrics"
        label={isAr ? "المقاييس المتاحة" : "Measures"}
        options={toOptions(source.metrics)}
      />
      <p className="text-xs text-muted-foreground">
        {isAr ? "هامش الربح والخصومات: غير متاحين في البيانات الحالية." : "Profit margin and discounts are not in the data."}
      </p>
    </FormSection>
  );
}

function Preview({ control }: { control: Control<ReportConfig> }) {
  const isAr = useLocale() === "ar";
  const { header, rows } = useReportTable(control);
  return (
    <Card className="gap-3 p-5 lg:col-span-3">
      <h2 className="text-base font-bold text-primary">{isAr ? "معاينة التقرير الحية" : "Live preview"}</h2>
      <Table>
        <TableHeader>
          <TableRow>
            {header.map((title) => (
              <TableHead key={title}>{title}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={String(row[0])}>
              {row.map((cell, index) => (
                <TableCell key={index}>{typeof cell === "number" ? cell.toLocaleString("en-US") : cell}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {rows.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">{isAr ? "لا توجد بيانات." : "No data."}</p>
      ) : null}
    </Card>
  );
}

function ExportButton({
  control,
  validate,
}: {
  control: Control<ReportConfig>;
  validate: () => Promise<boolean>;
}) {
  const isAr = useLocale() === "ar";
  const { header, rows } = useReportTable(control);
  const name = useWatch({ control, name: "name" });

  const download = async () => {
    if (!(await validate())) return;
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
      .join("\r\n");
    // The BOM makes Excel read the Arabic text as UTF-8.
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name.trim().replace(/[\\/:*?"<>|]+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(isAr ? "تم تصدير التقرير" : "Report exported");
  };

  return (
    <Button type="button" variant="outline" onClick={download}>
      <Download />
      {isAr ? "تصدير CSV" : "Export CSV"}
    </Button>
  );
}
