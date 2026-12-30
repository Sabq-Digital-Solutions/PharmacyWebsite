"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/features/admin/admin-context";
import {
  CheckboxField,
  ImageField,
  RadioCardsField,
  SelectField,
  TextareaField,
  TextField,
} from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, RecordNotFound } from "@/features/admin/forms/form-page";
import {
  DEFAULT_PRODUCT_IMAGE,
  DISPENSING_LABELS,
  PRODUCT_STATUS_LABELS,
  PRODUCTS_PATH,
  SUBCATEGORIES,
} from "@/features/admin/products/product-shared";
import { Link, useRouter } from "@/i18n/navigation";
import type { AdminProduct, AdminProductDispensing, AdminProductStatus } from "@/types/admin";
import type { Locale } from "@/types/domain";

const amount = z
  .string()
  .trim()
  .refine((value) => value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0), "invalidNumber");

function makeProductSchema(takenSkus: string[], takenBarcodes: string[]) {
  return z.object({
    name: z.string().trim().min(3, "minLength"),
    nameEn: z.string().trim(),
    sku: z
      .string()
      .trim()
      .min(1, "required")
      .refine((value) => !takenSkus.includes(value), "duplicateValue"),
    barcode: z
      .string()
      .trim()
      .regex(/^\d{8,14}$/, "barcodeFormat")
      .refine((value) => !takenBarcodes.includes(value), "duplicateValue"),
    activeIngredient: z.string().trim(),
    description: z.string().trim(),
    category: z.string().min(1, "required"),
    subCategory: z.string(),
    brand: z.string().min(1, "required"),
    salePrice: z
      .string()
      .trim()
      .min(1, "required")
      .refine((value) => Number(value) > 0, "positiveNumber"),
    comparePrice: amount,
    costPrice: amount,
    dispensing: z.enum(["otc", "rx_required", "pharmacist_review"]),
    trackBatches: z.boolean(),
    minThreshold: amount,
    status: z.enum(["active", "needs_review", "inactive"]),
    imageUrl: z.string(),
  });
}

type ProductFormValues = z.infer<ReturnType<typeof makeProductSchema>>;

export function AdminProductCreateView() {
  return <ProductForm />;
}

export function AdminProductEditView({ productId }: { productId: string }) {
  const isAr = useLocale() === "ar";
  const product = useAdmin().products.find((item) => item.id === productId);
  if (!product) {
    return (
      <RecordNotFound
        back={{ href: PRODUCTS_PATH, label: isAr ? "العودة للمنتجات" : "Back to products" }}
      />
    );
  }
  return <ProductForm product={product} />;
}

function ProductForm({ product }: { product?: AdminProduct }) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const router = useRouter();
  const { staff, products, categories, brands, addProduct, updateProduct } = useAdmin();
  const canSeeCost = staff.role === "owner" || staff.role === "manager";

  const schema = React.useMemo(() => {
    const others = products.filter((item) => item.id !== product?.id);
    return makeProductSchema(
      others.map((item) => item.sku),
      others.map((item) => item.barcode),
    );
  }, [products, product?.id]);

  const blank: ProductFormValues = {
    name: "",
    nameEn: "",
    sku: `SKU-${10500 + products.length}`,
    barcode: "",
    activeIngredient: "",
    description: "",
    category: "",
    subCategory: "",
    brand: "",
    salePrice: "",
    comparePrice: "",
    costPrice: "",
    dispensing: "otc",
    trackBatches: true,
    minThreshold: "15",
    status: "active",
    imageUrl: "",
  };
  const defaults: ProductFormValues = product
    ? {
        ...blank,
        name: product.name,
        nameEn: product.nameEn ?? "",
        sku: product.sku,
        barcode: product.barcode,
        activeIngredient: product.activeIngredient === "—" ? "" : product.activeIngredient,
        description: product.description ?? "",
        category: product.category,
        subCategory: product.subCategory ?? "",
        brand: product.brand,
        salePrice: String(product.salePrice),
        comparePrice: product.comparePrice ? String(product.comparePrice) : "",
        costPrice: String(product.costPrice),
        dispensing: product.dispensing,
        trackBatches: product.trackBatches ?? true,
        minThreshold: String(product.minThreshold ?? 15),
        status: product.status,
        imageUrl: product.imageUrl,
      }
    : blank;

  const form = useForm<ProductFormValues>({ resolver: zodResolver(schema), defaultValues: defaults });
  const { control } = form;
  const { isDirty, isSubmitting } = form.formState;

  const save = (values: ProductFormValues, addAnother = false) => {
    const record = {
      ...values,
      activeIngredient: values.activeIngredient || "—",
      salePrice: Number(values.salePrice),
      comparePrice: values.comparePrice ? Number(values.comparePrice) : undefined,
      costPrice: Number(values.costPrice || 0),
      minThreshold: Number(values.minThreshold || 0),
      imageUrl: values.imageUrl || DEFAULT_PRODUCT_IMAGE,
      stockByBranch: product?.stockByBranch ?? {},
    };
    if (product) {
      updateProduct(product.id, record);
      toast.success(isAr ? "تم تحديث بيانات المنتج" : "Product updated");
    } else {
      addProduct(record);
      toast.success(isAr ? "تمت إضافة المنتج للكتالوج" : "Product added");
    }
    if (addAnother) form.reset({ ...blank, sku: `SKU-${10501 + products.length}` });
    else router.push(product ? `${PRODUCTS_PATH}/${product.id}` : PRODUCTS_PATH);
  };

  const listLabel = isAr ? "المنتجات" : "Products";

  return (
    <AdminFormPage
      back={{ href: PRODUCTS_PATH, label: isAr ? "العودة للمنتجات" : "Back to products" }}
      crumbs={[
        isAr ? "الرئيسية" : "Home",
        listLabel,
        product
          ? isAr
            ? "تعديل بيانات المنتج"
            : "Edit product"
          : isAr
            ? "إضافة منتج جديد"
            : "New product",
      ]}
      title={
        product
          ? `${isAr ? "تعديل" : "Edit"}: ${product.name}`
          : isAr
            ? "إضافة منتج جديد"
            : "Add new product"
      }
      description={
        product
          ? isAr
            ? "تحديث البيانات المركزية للمنتج مع الحفاظ على استقلالية أرصدة الفروع."
            : "Update the central product record; branch stock is managed separately."
          : isAr
            ? "إنشاء سجل منتج مركزي جديد مع ضبط التصنيف، التسعير، قواعد الصرف الصيدلاني، وإعدادات المخزون."
            : "Create a central product with its category, pricing, dispensing rule and stock settings."
      }
      dirty={isDirty}
      onSubmit={form.handleSubmit((values) => save(values))}
      actions={
        product ? (
          <>
            <Button type="submit" disabled={isSubmitting}>
              <Save />
              {isAr ? "حفظ التعديلات" : "Save changes"}
            </Button>
            <Button type="button" variant="outline" disabled={!isDirty} onClick={() => form.reset()}>
              {isAr ? "تجاهل التغييرات" : "Discard changes"}
            </Button>
          </>
        ) : (
          <>
            <Button type="submit" disabled={isSubmitting}>
              <Save />
              {isAr ? "حفظ المنتج" : "Save product"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={form.handleSubmit((values) => save(values, true))}
            >
              {isAr ? "حفظ وإضافة منتج آخر" : "Save and add another"}
            </Button>
            <Button asChild variant="ghost">
              <Link href={PRODUCTS_PATH}>{isAr ? "إلغاء" : "Cancel"}</Link>
            </Button>
          </>
        )
      }
      aside={
        <>
          <FormSection title={isAr ? "و. حالة المنتج" : "F. Status"}>
            <SelectField
              control={control}
              name="status"
              label={isAr ? "حالة النشر في الكتالوج" : "Catalog status"}
              description={
                isAr
                  ? "حالة المنتج مستقلة عن توفر المخزون في الفروع."
                  : "Independent of stock availability in branches."
              }
              options={(Object.keys(PRODUCT_STATUS_LABELS) as AdminProductStatus[]).map((value) => ({
                value,
                label: PRODUCT_STATUS_LABELS[value][locale],
              }))}
            />
          </FormSection>
          <FormSection title={isAr ? "صورة المنتج" : "Product image"}>
            <ImageField
              control={control}
              name="imageUrl"
              label={isAr ? "اسحب صورة المنتج هنا أو اضغط للرفع" : "Drop the image here or choose it"}
              hint={
                isAr
                  ? "PNG أو JPG حتى 2 ميجابايت (أبعاد مربعة مفضلة)"
                  : "PNG or JPG up to 2 MB (square preferred)"
              }
            />
          </FormSection>
        </>
      }
    >
      <FormSection
        title={isAr ? "أ. المعلومات الأساسية للمنتج" : "A. Basic information"}
        className="md:grid-cols-2"
      >
        <TextField
          control={control}
          name="name"
          required
          label={isAr ? "اسم المنتج (بالعربية)" : "Product name (Arabic)"}
          placeholder="مثال: أوجمنتين 1 جم 14 قرص"
        />
        <TextField
          control={control}
          name="nameEn"
          dir="ltr"
          label={isAr ? "اسم المنتج (بالإنجليزية)" : "Product name (English)"}
          placeholder="e.g., Augmentin 1g 14 Tablets"
        />
        <TextField control={control} name="sku" required dir="ltr" label={isAr ? "رمز التخزين (SKU)" : "SKU"} />
        <TextField
          control={control}
          name="barcode"
          required
          dir="ltr"
          inputMode="numeric"
          label={isAr ? "الباركود الدولي (Barcode)" : "Barcode"}
          placeholder="6221004503312"
        />
        <TextField
          control={control}
          name="activeIngredient"
          dir="ltr"
          className="md:col-span-2"
          label={isAr ? "المادة الفعالة" : "Active ingredient"}
          placeholder="Amoxicillin + Clavulanic Acid"
        />
        <TextareaField
          control={control}
          name="description"
          className="md:col-span-2"
          label={isAr ? "وصف المنتج وملاحظات العرض" : "Description"}
          placeholder={
            isAr
              ? "أدخل وصفاً موجزاً وواضحاً للمنتج كما يظهر في الكتالوج..."
              : "A short, clear description as shown in the catalog..."
          }
        />
      </FormSection>

      <FormSection
        title={isAr ? "ب. التصنيف والعلامة التجارية" : "B. Category and brand"}
        className="md:grid-cols-3"
      >
        <SelectField
          control={control}
          name="category"
          required
          label={isAr ? "التصنيف الرئيسي" : "Category"}
          placeholder={isAr ? "اختر التصنيف" : "Choose"}
          options={categories
            .filter((item) => !item.parentId)
            .map((item) => ({ value: item.name, label: item.name }))}
        />
        <SubCategoryField control={control} />
        <SelectField
          control={control}
          name="brand"
          required
          label={isAr ? "العلامة التجارية" : "Brand"}
          placeholder={isAr ? "اختر العلامة" : "Choose"}
          options={Array.from(
            new Set([...brands.map((item) => item.name), ...(product ? [product.brand] : [])]),
          ).map((name) => ({ value: name, label: name }))}
        />
      </FormSection>

      <FormSection
        title={isAr ? "ج. التسعير" : "C. Pricing"}
        description={
          isAr ? "سعر التكلفة خاضع لصلاحيات الإدارة" : "Cost price is restricted to management"
        }
        className="md:grid-cols-3"
      >
        <div className="flex flex-col gap-1.5">
          <TextField
            control={control}
            name="salePrice"
            required
            dir="ltr"
            inputMode="decimal"
            label={isAr ? "سعر البيع الرسمي (ج.م)" : "Sale price (EGP)"}
          />
          {product ? (
            <PreviousValue control={control} name="salePrice" previous={String(product.salePrice)} />
          ) : null}
        </div>
        <TextField
          control={control}
          name="comparePrice"
          dir="ltr"
          inputMode="decimal"
          label={isAr ? "سعر المقارنة / قبل الخصم (اختياري)" : "Compare-at price (optional)"}
        />
        {canSeeCost ? (
          <TextField
            control={control}
            name="costPrice"
            dir="ltr"
            inputMode="decimal"
            label={isAr ? "سعر التكلفة (اختياري — مقيد الصلاحية)" : "Cost price (restricted)"}
          />
        ) : null}
      </FormSection>

      <FormSection
        title={isAr ? "د. قواعد الصرف والوصفة الطبية" : "D. Dispensing rules"}
        description={
          isAr
            ? "يُحدد نوع الصرف يدوياً وبشكل صريح لكل منتج ولا يتم استنتاجه تلقائياً."
            : "Set explicitly for every product; never inferred."
        }
      >
        <RadioCardsField
          control={control}
          name="dispensing"
          required
          label={isAr ? "نوع الصرف" : "Dispensing"}
          optionsClassName="md:grid-cols-3"
          options={(
            [
              ["otc", isAr ? "متاح للطلب المباشر دون روشتة." : "Can be ordered without a prescription."],
              ["rx_required", isAr ? "يلزم إرفاق روشتة معتمدة قبل الصرف." : "A valid prescription must be attached."],
              ["pharmacist_review", isAr ? "يُراجع الطلب من الصيدلي المناوب أولاً." : "The duty pharmacist reviews first."],
            ] as [AdminProductDispensing, string][]
          ).map(([value, description]) => ({
            value,
            label: DISPENSING_LABELS[value][locale],
            description,
          }))}
        />
        {product ? (
          <PreviousValue
            control={control}
            name="dispensing"
            previous={product.dispensing}
            format={(value) => DISPENSING_LABELS[value as AdminProductDispensing][locale]}
          />
        ) : null}
      </FormSection>

      <FormSection
        title={isAr ? "هـ. إعدادات المخزون وتتبع الصلاحية" : "E. Stock and expiry tracking"}
        description={
          isAr
            ? "تُدار أرصدة الفروع الفعلية من شاشة المخزون، بينما يحدد هذا القسم قواعد التتبع للمنتج."
            : "Branch balances are managed in Inventory; this section sets tracking rules."
        }
        className="md:grid-cols-2"
      >
        <CheckboxField
          control={control}
          name="trackBatches"
          label={isAr ? "تفعيل تتبع التشغيلات وتواريخ الصلاحية" : "Track batches and expiry"}
          description={
            isAr
              ? "مطلوب للأدوية والمكملات الغذائية لتنبيهات انتهاء الصلاحية."
              : "Needed for medicines and supplements to raise expiry alerts."
          }
        />
        <TextField
          control={control}
          name="minThreshold"
          dir="ltr"
          inputMode="numeric"
          label={isAr ? "الحد الأدنى الافتراضي للتنبيه في الفرع" : "Default branch low-stock threshold"}
        />
      </FormSection>
    </AdminFormPage>
  );
}

function SubCategoryField({ control }: { control: Control<ProductFormValues> }) {
  const isAr = useLocale() === "ar";
  const { categories } = useAdmin();
  const category = useWatch({ control, name: "category" });
  const current = useWatch({ control, name: "subCategory" });
  const parentId = categories.find((item) => item.name === category)?.id;
  const names = Array.from(
    new Set([
      ...(SUBCATEGORIES[category] ?? []),
      ...categories.filter((item) => parentId && item.parentId === parentId).map((item) => item.name),
      ...(current ? [current] : []),
    ]),
  );
  return (
    <SelectField
      control={control}
      name="subCategory"
      label={isAr ? "التصنيف الفرعي" : "Sub-category"}
      placeholder={isAr ? "اختياري" : "Optional"}
      disabled={names.length === 0}
      options={names.map((name) => ({ value: name, label: name }))}
    />
  );
}

function PreviousValue({
  control,
  name,
  previous,
  format = (value) => value,
}: {
  control: Control<ProductFormValues>;
  name: "salePrice" | "dispensing";
  previous: string;
  format?: (value: string) => string;
}) {
  const isAr = useLocale() === "ar";
  const value = useWatch({ control, name });
  if (value === previous) return null;
  return (
    <p className="flex items-center gap-2 text-xs text-muted-foreground">
      <Badge variant="warning">{isAr ? "معدّل" : "Changed"}</Badge>
      {isAr ? "السابق:" : "Was:"} {format(previous)}
    </p>
  );
}
