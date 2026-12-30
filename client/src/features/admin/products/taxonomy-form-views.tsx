"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/features/admin/admin-context";
import { SelectField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, RecordNotFound } from "@/features/admin/forms/form-page";
import { PRODUCTS_PATH } from "@/features/admin/products/product-shared";
import { Link, useRouter } from "@/i18n/navigation";
import type { AdminBrandItem, AdminCategoryItem } from "@/types/admin";

const CATEGORIES_TAB = `${PRODUCTS_PATH}?tab=categories`;
const BRANDS_TAB = `${PRODUCTS_PATH}?tab=brands`;
const NO_PARENT = "none";

const statusOptions = (isAr: boolean) => [
  { value: "active", label: isAr ? "نشط" : "Active" },
  { value: "inactive", label: isAr ? "غير نشط" : "Inactive" },
];

export function AdminCategoryFormView({ categoryId }: { categoryId?: string }) {
  const isAr = useLocale() === "ar";
  const category = useAdmin().categories.find((item) => item.id === categoryId);
  if (categoryId && !category) {
    return (
      <RecordNotFound
        back={{ href: CATEGORIES_TAB, label: isAr ? "العودة للتصنيفات" : "Back to categories" }}
      />
    );
  }
  return <CategoryForm category={category} />;
}

function CategoryForm({ category }: { category?: AdminCategoryItem }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const { categories, addCategory, updateCategory } = useAdmin();
  const others = categories.filter((item) => item.id !== category?.id);

  const schema = z.object({
    name: z
      .string()
      .trim()
      .min(2, "minLength")
      .refine((value) => !others.some((item) => item.name === value), "duplicateValue"),
    nameEn: z.string().trim(),
    parentId: z.string(),
    sortOrder: z
      .string()
      .trim()
      .regex(/^\d*$/, "invalidNumber"),
    status: z.enum(["active", "inactive"]),
  });
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category?.name ?? "",
      nameEn: category?.nameEn ?? "",
      parentId: category?.parentId ?? NO_PARENT,
      sortOrder: String(category?.sortOrder ?? categories.length + 1),
      status: category?.status ?? "active",
    },
  });
  const { control } = form;

  const save = (values: z.infer<typeof schema>) => {
    const record = {
      name: values.name,
      nameEn: values.nameEn,
      parentId: values.parentId === NO_PARENT ? undefined : values.parentId,
      sortOrder: Number(values.sortOrder || 0),
      status: values.status,
      slug: (values.nameEn || values.name).toLowerCase().replace(/\s+/g, "-"),
    };
    if (category) updateCategory(category.id, record);
    else addCategory({ ...record, productsCount: 0 });
    toast.success(isAr ? "تم حفظ التصنيف" : "Category saved");
    router.push(CATEGORIES_TAB);
  };

  const title = category
    ? isAr
      ? "تعديل تصنيف"
      : "Edit category"
    : isAr
      ? "إضافة تصنيف"
      : "Add category";

  return (
    <AdminFormPage
      back={{ href: CATEGORIES_TAB, label: isAr ? "العودة للتصنيفات" : "Back to categories" }}
      crumbs={[isAr ? "الرئيسية" : "Home", isAr ? "التصنيفات" : "Categories", title]}
      title={title}
      description={
        isAr
          ? "تحديد بيانات التصنيف باللغتين، التصنيف الأب، ترتيب العرض، وحالة التفعيل."
          : "Names in both languages, parent, display order and status."
      }
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit(save)}
      actions={
        <>
          <Button type="submit">
            <Save />
            {isAr ? "حفظ التصنيف" : "Save category"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={CATEGORIES_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
    >
      <FormSection title={isAr ? "بيانات التصنيف" : "Category details"} className="md:grid-cols-2">
        <TextField
          control={control}
          name="name"
          required
          label={isAr ? "اسم التصنيف (بالعربية)" : "Name (Arabic)"}
          placeholder="المضادات الحيوية"
        />
        <TextField
          control={control}
          name="nameEn"
          dir="ltr"
          label={isAr ? "اسم التصنيف (بالإنجليزية)" : "Name (English)"}
          placeholder="Antibiotics"
        />
        <SelectField
          control={control}
          name="parentId"
          label={isAr ? "التصنيف الأب" : "Parent category"}
          options={[
            { value: NO_PARENT, label: isAr ? "بدون (تصنيف رئيسي)" : "None (top level)" },
            ...others
              .filter((item) => !item.parentId)
              .map((item) => ({ value: item.id, label: item.name })),
          ]}
        />
        <TextField
          control={control}
          name="sortOrder"
          dir="ltr"
          inputMode="numeric"
          label={isAr ? "ترتيب العرض" : "Display order"}
        />
        <SelectField
          control={control}
          name="status"
          label={isAr ? "حالة التصنيف" : "Status"}
          options={statusOptions(isAr)}
        />
      </FormSection>
    </AdminFormPage>
  );
}

export function AdminBrandFormView({ brandId }: { brandId?: string }) {
  const isAr = useLocale() === "ar";
  const brand = useAdmin().brands.find((item) => item.id === brandId);
  if (brandId && !brand) {
    return (
      <RecordNotFound
        back={{ href: BRANDS_TAB, label: isAr ? "العودة للعلامات التجارية" : "Back to brands" }}
      />
    );
  }
  return <BrandForm brand={brand} />;
}

function BrandForm({ brand }: { brand?: AdminBrandItem }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const { brands, addBrand, updateBrand } = useAdmin();
  const others = brands.filter((item) => item.id !== brand?.id);

  const schema = z.object({
    name: z
      .string()
      .trim()
      .min(2, "minLength")
      .refine((value) => !others.some((item) => item.name === value), "duplicateValue"),
    nameEn: z.string().trim(),
    country: z.string().trim(),
    status: z.enum(["active", "inactive"]),
  });
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: brand?.name ?? "",
      nameEn: brand?.nameEn ?? "",
      country: brand?.country ?? "مصر",
      status: brand?.status ?? "active",
    },
  });
  const { control } = form;

  const save = (values: z.infer<typeof schema>) => {
    if (brand) updateBrand(brand.id, values);
    else addBrand({ ...values, productsCount: 0 });
    toast.success(isAr ? "تم حفظ العلامة التجارية" : "Brand saved");
    router.push(BRANDS_TAB);
  };

  const title = brand
    ? isAr
      ? "تعديل علامة تجارية"
      : "Edit brand"
    : isAr
      ? "إضافة علامة تجارية"
      : "Add brand";

  return (
    <AdminFormPage
      back={{ href: BRANDS_TAB, label: isAr ? "العودة للعلامات التجارية" : "Back to brands" }}
      crumbs={[isAr ? "الرئيسية" : "Home", isAr ? "العلامات التجارية" : "Brands", title]}
      title={title}
      description={
        isAr ? "تسجيل بيانات العلامة التجارية وبلد المنشأ." : "Brand details and country of origin."
      }
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit(save)}
      actions={
        <>
          <Button type="submit">
            <Save />
            {isAr ? "حفظ العلامة التجارية" : "Save brand"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={BRANDS_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
    >
      <FormSection title={isAr ? "بيانات العلامة" : "Brand details"} className="md:grid-cols-2">
        <TextField
          control={control}
          name="name"
          required
          label={isAr ? "الاسم (بالعربية)" : "Name"}
          placeholder="جلاكسو سميث كلاين"
        />
        <TextField
          control={control}
          name="nameEn"
          dir="ltr"
          label={isAr ? "الاسم (بالإنجليزية)" : "English name"}
          placeholder="GSK"
        />
        <TextField control={control} name="country" label={isAr ? "بلد المنشأ" : "Country of origin"} />
        <SelectField
          control={control}
          name="status"
          label={isAr ? "الحالة" : "Status"}
          options={statusOptions(isAr)}
        />
      </FormSection>
    </AdminFormPage>
  );
}
