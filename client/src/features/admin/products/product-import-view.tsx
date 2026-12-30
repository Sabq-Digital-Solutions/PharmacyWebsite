"use client";

import * as React from "react";
import { CheckCircle2, Download, FileSpreadsheet } from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdmin } from "@/features/admin/admin-context";
import { AdminFormPage, FormSection, SummaryRow } from "@/features/admin/forms/form-page";
import { PRODUCTS_PATH } from "@/features/admin/products/product-shared";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const HISTORY_TAB = `${PRODUCTS_PATH}?tab=imports`;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const TOTAL_ROWS = 240;
const BAD_ROWS = 6;

const MAPPING = [
  { column: "Product_Name", sample: "بنادول إكسترا 24 قرص", ar: "اسم المنتج (عربي) * — إلزامي", en: "Arabic name * — required", state: "auto" },
  { column: "Barcode", sample: "6221004501123", ar: "الباركود الدولي * — إلزامي", en: "Barcode * — required", state: "auto" },
  { column: "Sale_Price", sample: "72.00", ar: "سعر البيع الرسمي * — إلزامي", en: "Sale price * — required", state: "auto" },
  { column: "Dispensing_Rule", sample: "OTC", ar: "نوع الصرف (OTC / Rx / مراجعة)", en: "Dispensing rule", state: "suggested" },
  { column: "ملاحظات_المورد", sample: "توريد ديسمبر", ar: "— تجاهل هذا العمود —", en: "— ignore this column —", state: "unmatched" },
] as const;

export function AdminProductImportView() {
  const isAr = useLocale() === "ar";
  const { staff, addImportJob } = useAdmin();
  const [step, setStep] = React.useState(0);
  const [file, setFile] = React.useState<{ name: string; size: number } | null>(null);
  const [policy, setPolicy] = React.useState("update");

  const steps = isAr
    ? ["رفع الملف", "مطابقة الأعمدة", "معاينة والتحقق", "حل التعارضات", "التأكيد والنتائج"]
    : ["Upload", "Map columns", "Preview", "Conflicts", "Confirm and results"];
  const done = step === 5;
  const skipped = policy === "skip" ? BAD_ROWS + 14 : BAD_ROWS;
  const imported = TOTAL_ROWS - skipped;

  const pick = (chosen: File | undefined) => {
    if (!chosen) return;
    if (!/\.(xlsx|csv)$/i.test(chosen.name) || chosen.size > MAX_FILE_BYTES) {
      toast.error(isAr ? "اختر ملف xlsx أو csv حتى 10 ميجابايت" : "Choose an .xlsx or .csv file up to 10 MB");
      return;
    }
    setFile({ name: chosen.name, size: chosen.size });
  };

  const next = () => {
    if (step === 4 && file) {
      addImportJob({
        fileName: file.name,
        uploadedBy: staff.name,
        totalRows: TOTAL_ROWS,
        importedRows: imported,
        skippedRows: skipped,
        status: skipped > 0 ? "partial" : "completed",
      });
    }
    setStep((current) => current + 1);
  };

  const downloadTemplate = () => {
    const blob = new Blob([`${MAPPING.slice(0, 4).map((row) => row.column).join(",")}\n`], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "products-template.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminFormPage
      back={{ href: PRODUCTS_PATH, label: isAr ? "العودة للمنتجات" : "Back to products" }}
      crumbs={[isAr ? "الرئيسية" : "Home", isAr ? "المنتجات" : "Products", isAr ? "استيراد المنتجات" : "Import products"]}
      title={isAr ? "استيراد المنتجات" : "Import products"}
      description={
        isAr
          ? "رفع ملف Excel أو CSV ومراجعته قبل تطبيق أي تغييرات على الكتالوج."
          : "Upload an Excel or CSV file and review it before anything changes."
      }
      dirty={file !== null && !done}
      actions={
        <>
          <Button variant="outline" onClick={downloadTemplate}>
            <Download />
            {isAr ? "تحميل قالب Excel القياسي" : "Download template"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={HISTORY_TAB}>{isAr ? "سجل الاستيراد" : "Import history"}</Link>
          </Button>
        </>
      }
      aside={
        step === 0 ? (
          <Card className="gap-2 p-4 text-xs text-muted-foreground">
            <h2 className="text-sm font-bold text-primary">
              {isAr ? "إرشادات هامة قبل الاستيراد" : "Before you import"}
            </h2>
            <p>{isAr ? "لا يتم تنفيذ الاستيراد تلقائياً عند رفع الملف؛ ستتمكن من مراجعة الأعمدة والأخطاء أولاً." : "Nothing is imported on upload; you review columns and errors first."}</p>
            <p>{isAr ? "الباركود ورمز SKU هما المفتاح الأساسي لاكتشاف المنتجات المكررة." : "Barcode and SKU are the keys used to detect duplicates."}</p>
            <p>{isAr ? "الاستيراد العام للمنتجات لا يستبدل أرصدة المخزون الفعلية في الفروع." : "A product import never replaces branch stock."}</p>
          </Card>
        ) : undefined
      }
      footer={
        done ? (
          <Button asChild>
            <Link href={HISTORY_TAB}>{isAr ? "إنهاء وعرض السجل" : "Finish and view history"}</Link>
          </Button>
        ) : (
          <>
            <Button onClick={next} disabled={!file}>
              {step === 4
                ? isAr
                  ? "تأكيد وبدء الاستيراد"
                  : "Confirm import"
                : `${isAr ? "التالي:" : "Next:"} ${steps[step + 1]}`}
            </Button>
            {step > 0 ? (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                {isAr ? "السابق" : "Back"}
              </Button>
            ) : null}
            {file && step === 0 ? (
              <Button variant="ghost" onClick={() => setFile(null)}>
                {isAr ? "إزالة الملف" : "Remove file"}
              </Button>
            ) : null}
          </>
        )
      }
    >
      <Card className="gap-3 p-4">
        <ol className="grid grid-cols-5 gap-2 text-center text-xs">
          {steps.map((label, index) => (
            <li
              key={label}
              aria-current={Math.min(step, 4) === index ? "step" : undefined}
              className={cn(
                "text-muted-foreground",
                index <= step && "font-bold text-primary",
              )}
            >
              {index + 1}. {label}
            </li>
          ))}
        </ol>
        <Progress value={(Math.min(step + 1, 5) / 5) * 100} className="h-2" />
      </Card>

      {step === 0 ? (
        <Card
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            pick(event.dataTransfer.files[0]);
          }}
          className="items-center gap-3 border-dashed p-8 text-center"
        >
          <FileSpreadsheet className="size-9 text-info" />
          <p className="font-bold text-primary">
            {isAr ? "اسحب ملف Excel أو CSV وأفلته هنا" : "Drop an Excel or CSV file here"}
          </p>
          <p className="text-xs text-muted-foreground">
            {isAr ? "الصيغ المدعومة: xlsx, csv — الحد الأقصى 10 ميجابايت (حتى 10,000 صف)." : "xlsx or csv, up to 10 MB (10,000 rows)."}
          </p>
          <Input
            type="file"
            accept=".xlsx,.csv"
            aria-label={isAr ? "اختيار ملف من الجهاز" : "Choose a file"}
            onChange={(event) => pick(event.target.files?.[0])}
            className="max-w-xs"
          />
          {file ? (
            <p className="text-sm">
              {file.name} • {(file.size / 1024).toFixed(1)} KB • {TOTAL_ROWS} {isAr ? "صف" : "rows"}
            </p>
          ) : null}
        </Card>
      ) : null}

      {step === 1 ? (
        <FormSection
          title={isAr ? "مطابقة أعمدة ملف الاستيراد" : "Column mapping"}
          description={
            isAr
              ? "تم اكتشاف عمود واحد غير مطابق، بينما جميع الحقول الإلزامية مطابقة."
              : "One column is unmatched; every required field is mapped."
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isAr ? "عمود الملف المصدر" : "File column"}</TableHead>
                <TableHead>{isAr ? "عينة من الصف الأول" : "Sample"}</TableHead>
                <TableHead>{isAr ? "حقل النظام المستهدف" : "System field"}</TableHead>
                <TableHead>{isAr ? "حالة المطابقة" : "Match"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MAPPING.map((row) => (
                <TableRow key={row.column}>
                  <TableCell className="font-mono text-xs">{row.column}</TableCell>
                  <TableCell>{row.sample}</TableCell>
                  <TableCell>{isAr ? row.ar : row.en}</TableCell>
                  <TableCell>
                    <Badge variant={row.state === "auto" ? "success" : row.state === "suggested" ? "warning" : "outline"}>
                      {row.state === "auto"
                        ? isAr ? "مطابقة تلقائية" : "Auto"
                        : row.state === "suggested"
                          ? isAr ? "مقترح" : "Suggested"
                          : isAr ? "غير مطابق" : "Unmatched"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </FormSection>
      ) : null}

      {step === 2 ? (
        <FormSection title={isAr ? "معاينة البيانات والتحقق" : "Preview and validation"} className="sm:grid-cols-3">
          {[
            [TOTAL_ROWS, isAr ? "إجمالي الصفوف" : "Total rows"],
            [TOTAL_ROWS - BAD_ROWS, isAr ? "صفوف جاهزة" : "Valid rows"],
            [BAD_ROWS, isAr ? "صفوف بها أخطاء" : "Rows with errors"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-lg border border-border p-3 text-center">
              <p className="text-xl font-bold text-primary">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </FormSection>
      ) : null}

      {step === 3 ? (
        <FormSection
          title={isAr ? "حل التكرارات والتعارضات" : "Duplicates and conflicts"}
          description={isAr ? "14 منتجاً موجود بنفس الباركود." : "14 products share a barcode with existing ones."}
        >
          <RadioGroup value={policy} onValueChange={setPolicy}>
            {[
              ["update", isAr ? "تحديث بيانات وأسعار المنتجات الموجودة" : "Update the existing products"],
              ["skip", isAr ? "تخطي المنتجات المكررة" : "Skip the duplicates"],
            ].map(([value, label]) => (
              <Label key={value} className="flex items-center gap-3 rounded-lg border border-border p-3">
                <RadioGroupItem value={value} />
                {label}
              </Label>
            ))}
          </RadioGroup>
        </FormSection>
      ) : null}

      {step === 4 ? (
        <FormSection title={isAr ? "تأكيد الاستيراد" : "Confirm import"}>
          <SummaryRow label={isAr ? "الملف" : "File"}>{file?.name}</SummaryRow>
          <SummaryRow label={isAr ? "صفوف سيتم استيرادها" : "Rows to import"}>{imported}</SummaryRow>
          <SummaryRow label={isAr ? "صفوف سيتم تخطيها" : "Rows to skip"}>{skipped}</SummaryRow>
        </FormSection>
      ) : null}

      {done ? (
        <Card className="items-center gap-2 p-8 text-center">
          <CheckCircle2 className="size-10 text-success" />
          <p className="text-base font-bold text-primary">
            {isAr ? `تم استيراد ${imported} منتج بنجاح` : `${imported} products imported`}
          </p>
          <p className="text-sm text-muted-foreground">
            {isAr ? `تم تخطي ${skipped} صف.` : `${skipped} rows skipped.`}
          </p>
        </Card>
      ) : null}
    </AdminFormPage>
  );
}
