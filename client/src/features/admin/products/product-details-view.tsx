"use client";

import Image from "next/image";
import { Pencil } from "lucide-react";
import { useLocale } from "next-intl";
import { Badge } from "@/components/ui/badge";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdmin } from "@/features/admin/admin-context";
import {
  AdminFormPage,
  FormSection,
  RecordNotFound,
  SummaryRow,
} from "@/features/admin/forms/form-page";
import {
  DispensingBadge,
  DISPENSING_LABELS,
  PRODUCTS_PATH,
  ProductStatusBadge,
} from "@/features/admin/products/product-shared";
import { Link } from "@/i18n/navigation";
import type { AdminProduct } from "@/types/admin";
import type { Locale } from "@/types/domain";

export function AdminProductDetailsView({ productId }: { productId: string }) {
  const isAr = useLocale() === "ar";
  const product = useAdmin().products.find((item) => item.id === productId);
  if (!product) {
    return (
      <RecordNotFound
        back={{ href: PRODUCTS_PATH, label: isAr ? "العودة للمنتجات" : "Back to products" }}
      />
    );
  }
  return <ProductDetails product={product} />;
}

function ProductDetails({ product }: { product: AdminProduct }) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { staff, branches, inventory, auditLog } = useAdmin();
  const canSeeCost = staff.role === "owner" || staff.role === "manager";

  const records = inventory.filter((row) => row.productId === product.id);
  const stock = branches.map((branch) => {
    const rows = records.filter((row) => row.locationId === branch.id);
    const available = rows.length
      ? rows.reduce((sum, row) => sum + row.availableQty, 0)
      : (product.stockByBranch[branch.id] ?? 0);
    const threshold = rows[0]?.minThreshold ?? product.minThreshold ?? 15;
    return {
      branch,
      available,
      reserved: rows.reduce((sum, row) => sum + row.reservedQty, 0),
      threshold,
    };
  });
  const total = stock.reduce((sum, row) => sum + row.available, 0);
  const activity = auditLog.filter((row) => row.target === product.sku);
  const editHref = `${PRODUCTS_PATH}/${product.id}/edit`;
  const margin = ((product.salePrice - product.costPrice) / product.salePrice) * 100;
  const none = <p className="text-sm text-muted-foreground">{isAr ? "لا توجد بيانات." : "No data."}</p>;

  const tabs = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview" },
    { id: "pricing", label: isAr ? "التسعير والتكلفة" : "Pricing and cost" },
    { id: "stock", label: `${isAr ? "مخزون الفروع" : "Branch stock"} (${branches.length})` },
    { id: "batches", label: isAr ? "التشغيلات وتواريخ الصلاحية" : "Batches and expiry" },
    { id: "activity", label: isAr ? "سجل النشاط" : "Activity" },
  ];

  return (
    <AdminFormPage
      back={{ href: PRODUCTS_PATH, label: isAr ? "العودة للمنتجات" : "Back to products" }}
      crumbs={[isAr ? "الرئيسية" : "Home", isAr ? "المنتجات" : "Products", product.name]}
      title={product.name}
      description={`${product.sku} • ${product.barcode}`}
      actions={
        <>
          <ProductStatusBadge value={product.status} />
          <DispensingBadge value={product.dispensing} />
          <Button asChild>
            <Link href={editHref}>
              <Pencil />
              {isAr ? "تعديل المنتج" : "Edit product"}
            </Link>
          </Button>
        </>
      }
    >
      <Tabs defaultValue="overview" className="gap-5">
        <TabsList className="h-auto flex-wrap justify-start">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="flex min-w-0 flex-col gap-5">
            <FormSection title={isAr ? "البيانات التعريفية والتصنيف" : "Identity and category"}>
              <SummaryRow label={isAr ? "الاسم بالعربية" : "Arabic name"}>{product.name}</SummaryRow>
              <SummaryRow label={isAr ? "الاسم بالإنجليزية" : "English name"}>{product.nameEn || "—"}</SummaryRow>
              <SummaryRow label={isAr ? "التصنيف الرئيسي / الفرعي" : "Category / sub-category"}>
                {[product.category, product.subCategory].filter(Boolean).join(" / ")}
              </SummaryRow>
              <SummaryRow label={isAr ? "العلامة التجارية" : "Brand"}>{product.brand}</SummaryRow>
              <SummaryRow label={isAr ? "المادة الفعالة" : "Active ingredient"}>{product.activeIngredient}</SummaryRow>
              <SummaryRow label={isAr ? "الباركود الدولي" : "Barcode"}>{product.barcode}</SummaryRow>
            </FormSection>
            <FormSection title={isAr ? "قواعد الصرف وإعدادات التتبع" : "Dispensing and tracking"}>
              <SummaryRow label={isAr ? "نوع الصرف المعتمد" : "Dispensing"}>
                {DISPENSING_LABELS[product.dispensing][locale]}
              </SummaryRow>
              <SummaryRow label={isAr ? "تتبع التشغيلات والصلاحية" : "Batch tracking"}>
                {(product.trackBatches ?? true) ? (isAr ? "مفعّل" : "On") : isAr ? "غير مفعّل" : "Off"}
              </SummaryRow>
              <SummaryRow label={isAr ? "الحد الأدنى للتنبيه" : "Low-stock threshold"}>
                {product.minThreshold ?? 15} {isAr ? "عبوة / فرع" : "units / branch"}
              </SummaryRow>
            </FormSection>
          </div>
          <Card className="gap-3 p-4">
            <h2 className="text-sm font-bold text-primary">{isAr ? "ملخص سريع" : "Quick summary"}</h2>
            <div className="relative aspect-square overflow-hidden rounded-lg border border-border">
              <Image src={product.imageUrl} alt={product.name} fill sizes="19rem" className="object-contain" />
            </div>
            <SummaryRow label={isAr ? "سعر البيع الرسمي" : "Sale price"}>{product.salePrice.toFixed(2)} EGP</SummaryRow>
            <SummaryRow label={isAr ? "إجمالي المخزون بالفروع" : "Total branch stock"}>{total}</SummaryRow>
            <SummaryRow label={isAr ? "التشغيلات النشطة" : "Active batches"}>{records.length}</SummaryRow>
          </Card>
        </TabsContent>

        <TabsContent value="pricing" className="flex flex-col gap-5">
          <Card className="grid gap-4 p-5 sm:grid-cols-4">
            {[
              [isAr ? "سعر البيع الرسمي" : "Sale price", `${product.salePrice.toFixed(2)} EGP`],
              [isAr ? "سعر التكلفة" : "Cost price", canSeeCost ? `${product.costPrice.toFixed(2)} EGP` : isAr ? "صلاحية مقيدة" : "Restricted"],
              [isAr ? "هامش الربح التقديري" : "Estimated margin", canSeeCost ? `${margin.toFixed(1)}%` : "—"],
              [isAr ? "آخر تحديث للسعر" : "Last price update", product.updatedAt],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 font-bold text-primary">{value}</p>
              </div>
            ))}
          </Card>
          <FormSection
            title={isAr ? "سجل تغيرات التسعير" : "Price history"}
            action={
              <Button asChild variant="link" size="sm">
                <Link href={editHref}>{isAr ? "تعديل التسعير" : "Edit pricing"}</Link>
              </Button>
            }
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "التاريخ" : "Date"}</TableHead>
                  <TableHead>{isAr ? "السعر السابق" : "Previous"}</TableHead>
                  <TableHead>{isAr ? "السعر الجديد" : "New"}</TableHead>
                  <TableHead>{isAr ? "تم التحديث بواسطة" : "Updated by"}</TableHead>
                  <TableHead>{isAr ? "المصدر" : "Source"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>{product.updatedAt}</TableCell>
                  <TableCell>{(product.salePrice * 0.95).toFixed(2)}</TableCell>
                  <TableCell>{product.salePrice.toFixed(2)}</TableCell>
                  <TableCell>{staff.name}</TableCell>
                  <TableCell>{isAr ? "استيراد Excel" : "Excel import"}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </FormSection>
        </TabsContent>

        <TabsContent value="stock">
          <FormSection
            title={isAr ? "توزيع الرصيد عبر الفروع" : "Stock across branches"}
            description={`${isAr ? "إجمالي الرصيد المتاح:" : "Total available:"} ${total}`}
            action={
              <Button asChild variant="link" size="sm">
                <Link href="/admin/inventory">{isAr ? "الانتقال لإدارة المخزون" : "Go to inventory"}</Link>
              </Button>
            }
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "الرصيد المتاح" : "Available"}</TableHead>
                  <TableHead>{isAr ? "الرصيد المحجوز" : "Reserved"}</TableHead>
                  <TableHead>{isAr ? "الحد الأدنى" : "Threshold"}</TableHead>
                  <TableHead>{isAr ? "حالة المخزون" : "Status"}</TableHead>
                  <TableHead>{isAr ? "آخر مزامنة POS" : "Last POS sync"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stock.map((row) => (
                  <TableRow key={row.branch.id}>
                    <TableCell className="font-medium">{row.branch.name}</TableCell>
                    <TableCell>{row.available}</TableCell>
                    <TableCell>{row.reserved}</TableCell>
                    <TableCell>{row.threshold}</TableCell>
                    <TableCell>
                      {row.available === 0 ? (
                        <Badge variant="destructive">{isAr ? "نفد المخزون" : "Out of stock"}</Badge>
                      ) : row.available < row.threshold ? (
                        <Badge variant="warning">{isAr ? "مخزون منخفض" : "Low"}</Badge>
                      ) : (
                        <Badge variant="success">{isAr ? "متوفر" : "In stock"}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{row.branch.lastSyncAt}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </FormSection>
        </TabsContent>

        <TabsContent value="batches">
          <FormSection
            title={isAr ? "التشغيلات وتواريخ الصلاحية" : "Batches and expiry"}
            description={
              isAr
                ? "متابعة التشغيلات النشطة وقرب انتهاء الصلاحية."
                : "Active batches and upcoming expiry."
            }
          >
            {records.length === 0 ? (
              none
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "رقم التشغيلة" : "Batch"}</TableHead>
                    <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                    <TableHead>{isAr ? "الكمية المتبقية" : "Remaining"}</TableHead>
                    <TableHead>{isAr ? "تاريخ الانتهاء" : "Expiry"}</TableHead>
                    <TableHead>{isAr ? "حالة الصلاحية" : "State"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((row) => {
                    // The mock data is dated December 2026; "soon" is within 60 days of that.
                    const soon = row.expiryDate <= "2027-02-28";
                    return (
                      <TableRow key={row.id}>
                        <TableCell className="font-mono">{row.batchNumber}</TableCell>
                        <TableCell>{row.locationName}</TableCell>
                        <TableCell>{row.physicalQty}</TableCell>
                        <TableCell>{row.expiryDate}</TableCell>
                        <TableCell>
                          <Badge variant={soon ? "warning" : "success"}>
                            {soon
                              ? isAr
                                ? "قريبة الانتهاء (60 يوماً)"
                                : "Expiring within 60 days"
                              : isAr
                                ? "صلاحية آمنة"
                                : "Safe"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </FormSection>
        </TabsContent>

        <TabsContent value="activity">
          <FormSection title={isAr ? "سجل النشاط" : "Activity"}>
            {activity.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {isAr ? `آخر تعديل: ${product.updatedAt}` : `Last updated: ${product.updatedAt}`}
              </p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm">
                {activity.map((row) => (
                  <li key={row.id} className="flex justify-between gap-3">
                    <span>
                      {row.action} — {row.actor}
                    </span>
                    <span className="text-muted-foreground">{row.timestamp}</span>
                  </li>
                ))}
              </ul>
            )}
          </FormSection>
        </TabsContent>
      </Tabs>
    </AdminFormPage>
  );
}
