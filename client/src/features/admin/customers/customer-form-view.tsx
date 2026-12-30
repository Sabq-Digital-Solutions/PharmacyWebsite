"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { SEED_INSURANCE_PARTNERS, SEED_SUEZ_DISTRICTS } from "@/data/seed";
import { useAdmin } from "@/features/admin/admin-context";
import { CUSTOMERS_PATH } from "@/features/admin/customers/customer-shared";
import { SelectField, TextareaField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, RecordNotFound } from "@/features/admin/forms/form-page";
import { Link, useRouter } from "@/i18n/navigation";
import { egyptianPhoneRegex } from "@/lib/validators";
import type { AdminCustomer } from "@/types/admin";

const DIRECTORY_TAB = `${CUSTOMERS_PATH}?tab=directory`;

/** The default address is only collected while creating; afterwards it has its own page. */
function makeCustomerSchema(takenPhones: string[], creating: boolean) {
  return z
    .object({
      name: z.string().trim().min(3, "minLength"),
      phone: z
        .string()
        .trim()
        .regex(egyptianPhoneRegex, "invalidPhone")
        .refine((value) => !takenPhones.includes(value), "duplicateValue"),
      email: z
        .string()
        .trim()
        .refine((value) => value === "" || z.email().safeParse(value).success, "invalidEmail"),
      status: z.enum(["active", "inactive"]),
      provider: z.string().min(1, "required"),
      notes: z.string().trim(),
      addressLabel: z.string().trim(),
      district: z.string(),
      street: z.string().trim(),
      building: z.string().trim(),
      floor: z.string().trim(),
    })
    .superRefine((data, ctx) => {
      if (!creating) return;
      for (const key of ["district", "street", "building"] as const) {
        if (!data[key]) ctx.addIssue({ code: "custom", path: [key], message: "required" });
      }
    });
}

type CustomerValues = z.infer<ReturnType<typeof makeCustomerSchema>>;

export function AdminCustomerFormView({ customerId }: { customerId?: string }) {
  const isAr = useLocale() === "ar";
  const { customers } = useAdmin();
  const customer = customers.find((item) => item.id === customerId);
  if (customerId && !customer) {
    return (
      <RecordNotFound back={{ href: DIRECTORY_TAB, label: isAr ? "العودة إلى دليل العملاء" : "Back to customers" }} />
    );
  }
  return <CustomerForm customer={customer} />;
}

function CustomerForm({ customer }: { customer?: AdminCustomer }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const { customers, addCustomer, updateCustomer } = useAdmin();

  const schema = makeCustomerSchema(
    customers.filter((item) => item.id !== customer?.id).map((item) => item.phone),
    !customer,
  );
  const form = useForm<CustomerValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: customer?.name ?? "",
      phone: customer?.phone ?? "",
      email: customer && customer.email !== "—" ? customer.email : "",
      status: customer?.status ?? "active",
      provider: customer?.insuranceProvider ?? "none",
      notes: customer?.notes ?? "",
      addressLabel: "المنزل",
      district: "",
      street: "",
      building: "",
      floor: "",
    },
  });
  const { control } = form;

  const save = (values: CustomerValues) => {
    const base = {
      name: values.name,
      phone: values.phone,
      email: values.email || "—",
      status: values.status,
      hasInsurance: values.provider !== "none",
      insuranceProvider: values.provider === "none" ? undefined : values.provider,
      notes: values.notes,
    };
    if (customer) {
      updateCustomer(customer.id, base);
      toast.success(isAr ? "تم حفظ بيانات العميل" : "Customer updated");
    } else {
      const district = `${values.district} — السويس`;
      addCustomer({
        ...base,
        district,
        type: "registered",
        addresses: [
          {
            id: "default",
            label: values.addressLabel || "المنزل",
            recipient: values.name,
            phone: values.phone,
            district,
            street: values.street,
            building: values.building,
            floor: values.floor,
            instructions: "",
            isDefault: true,
          },
        ],
      });
      toast.success(isAr ? "تمت إضافة العميل بنجاح" : "Customer added");
    }
    router.push(DIRECTORY_TAB);
  };

  const title = customer
    ? `${isAr ? "تعديل بيانات العميل" : "Edit customer"}: ${customer.name}`
    : isAr ? "إضافة عميل جديد" : "Add a new customer";

  return (
    <AdminFormPage
      back={{ href: DIRECTORY_TAB, label: isAr ? "العودة إلى دليل العملاء" : "Back to customers" }}
      crumbs={[isAr ? "العملاء" : "Customers", title]}
      title={title}
      description={
        isAr
          ? "بيانات التواصل الأساسية مع التحقق من عدم تكرار رقم الجوال."
          : "Contact details, checked against duplicate mobile numbers."
      }
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit(save)}
      actions={
        <>
          <Button type="submit">
            <Save />
            {isAr ? "حفظ العميل" : "Save customer"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={DIRECTORY_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
    >
      <FormSection title={isAr ? "البيانات الأساسية" : "Basic details"} className="md:grid-cols-2">
        <TextField control={control} name="name" required label={isAr ? "الاسم بالكامل" : "Full name"} />
        <TextField control={control} name="phone" required dir="ltr" inputMode="tel" placeholder="010XXXXXXXX" label={isAr ? "رقم الجوال" : "Mobile"} />
        <TextField control={control} name="email" dir="ltr" type="email" label={isAr ? "البريد الإلكتروني (اختياري)" : "Email (optional)"} />
        <SelectField
          control={control}
          name="status"
          label={isAr ? "الحالة" : "Status"}
          options={[
            { value: "active", label: isAr ? "نشط" : "Active" },
            { value: "inactive", label: isAr ? "غير نشط" : "Inactive" },
          ]}
        />
        <SelectField
          control={control}
          name="provider"
          label={isAr ? "جهة التأمين" : "Insurance provider"}
          options={[
            { value: "none", label: isAr ? "بدون تأمين" : "No insurance" },
            ...SEED_INSURANCE_PARTNERS.map((p) => ({ value: p.name.ar, label: isAr ? p.name.ar : p.name.en })),
          ]}
        />
        <DuplicateWarning control={control} ownId={customer?.id} />
      </FormSection>

      {customer ? (
        <FormSection
          title={isAr ? "ملاحظات الحساب" : "Account notes"}
          action={
            <Button asChild variant="outline" size="sm">
              <Link href={`${CUSTOMERS_PATH}/${customer.id}/addresses/new`}>
                <MapPin />
                {isAr ? "إضافة عنوان" : "Add address"}
              </Link>
            </Button>
          }
        >
          <TextareaField control={control} name="notes" rows={3} label={isAr ? "ملاحظات داخلية" : "Internal notes"} />
        </FormSection>
      ) : (
        <FormSection title={isAr ? "العنوان الافتراضي" : "Default address"} className="md:grid-cols-2">
          <TextField control={control} name="addressLabel" label={isAr ? "تسمية العنوان" : "Label"} />
          <SelectField
            control={control}
            name="district"
            required
            label={isAr ? "المنطقة داخل السويس" : "Suez district"}
            placeholder={isAr ? "اختر المنطقة" : "Choose a district"}
            options={SEED_SUEZ_DISTRICTS.map((d) => ({ value: d.ar, label: isAr ? d.ar : d.en }))}
          />
          <TextField control={control} name="street" required label={isAr ? "الشارع" : "Street"} />
          <TextField control={control} name="building" required label={isAr ? "رقم المبنى" : "Building"} />
          <TextField control={control} name="floor" label={isAr ? "الدور / الشقة" : "Floor / flat"} />
        </FormSection>
      )}
    </AdminFormPage>
  );
}

function DuplicateWarning({ control, ownId }: { control: Control<CustomerValues>; ownId?: string }) {
  const isAr = useLocale() === "ar";
  const { customers } = useAdmin();
  const phone = useWatch({ control, name: "phone" });
  const match = customers.find((item) => item.id !== ownId && item.phone === phone.trim());
  if (!match) return null;
  return (
    <p className="rounded-lg bg-warning-soft p-3 text-xs text-warning-soft-foreground md:col-span-2">
      {isAr
        ? `رقم الجوال مسجل بالفعل للعميل «${match.name}». لا يتم دمج الحسابات تلقائياً.`
        : `This mobile already belongs to “${match.name}”. Accounts are never merged automatically.`}
    </p>
  );
}
