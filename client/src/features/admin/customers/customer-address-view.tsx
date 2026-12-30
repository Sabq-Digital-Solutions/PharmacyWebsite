"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SEED_SUEZ_DISTRICTS } from "@/data/seed";
import { useAdmin } from "@/features/admin/admin-context";
import { CUSTOMERS_PATH, getCustomerAddresses } from "@/features/admin/customers/customer-shared";
import { CheckboxField, SelectField, TextareaField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, RecordNotFound } from "@/features/admin/forms/form-page";
import { Link, useRouter } from "@/i18n/navigation";
import { egyptianPhoneRegex } from "@/lib/validators";
import type { AdminCustomer, AdminCustomerAddress } from "@/types/admin";

const DIRECTORY_TAB = `${CUSTOMERS_PATH}?tab=directory`;

const addressSchema = z.object({
  label: z.string().trim().min(1, "required"),
  recipient: z.string().trim().min(3, "minLength"),
  phone: z.string().trim().regex(egyptianPhoneRegex, "invalidPhone"),
  district: z.string().min(1, "required"),
  street: z.string().trim().min(1, "required"),
  building: z.string().trim().min(1, "required"),
  floor: z.string().trim(),
  instructions: z.string().trim(),
  isDefault: z.boolean(),
});

type AddressValues = z.infer<typeof addressSchema>;

export function AdminCustomerAddressView({ customerId, addressId }: { customerId: string; addressId?: string }) {
  const isAr = useLocale() === "ar";
  const { customers } = useAdmin();
  const customer = customers.find((item) => item.id === customerId);
  const address = customer ? getCustomerAddresses(customer).find((item) => item.id === addressId) : undefined;
  if (!customer || (addressId && !address)) {
    return (
      <RecordNotFound back={{ href: DIRECTORY_TAB, label: isAr ? "العودة إلى دليل العملاء" : "Back to customers" }} />
    );
  }
  return <AddressForm customer={customer} address={address} />;
}

function AddressForm({ customer, address }: { customer: AdminCustomer; address?: AdminCustomerAddress }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const { updateCustomer } = useAdmin();
  const form = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: address?.label ?? "",
      recipient: address?.recipient ?? customer.name,
      phone: address?.phone ?? customer.phone,
      district: address?.district.replace(" — السويس", "") ?? "",
      street: address?.street ?? "",
      building: address?.building ?? "",
      floor: address?.floor ?? "",
      instructions: address?.instructions ?? "",
      isDefault: address?.isDefault ?? false,
    },
  });
  const { control } = form;

  const save = (values: AddressValues) => {
    const id = address?.id ?? `addr-${getCustomerAddresses(customer).length + 1}`;
    const next: AdminCustomerAddress = { ...values, id, district: `${values.district} — السويس` };
    const current = getCustomerAddresses(customer);
    let addresses = address
      ? current.map((item) => (item.id === id ? next : item))
      : [...current, next];
    if (next.isDefault) addresses = addresses.map((item) => ({ ...item, isDefault: item.id === id }));
    else if (!addresses.some((item) => item.isDefault)) addresses[0] = { ...addresses[0], isDefault: true };
    updateCustomer(customer.id, {
      addresses,
      district: addresses.find((item) => item.isDefault)?.district ?? customer.district,
    });
    toast.success(isAr ? "تم حفظ العنوان" : "Address saved");
    router.push(DIRECTORY_TAB);
  };

  const title = address
    ? isAr ? "تعديل عنوان التوصيل" : "Edit delivery address"
    : isAr ? "إضافة عنوان توصيل" : "Add a delivery address";

  return (
    <AdminFormPage
      back={{ href: DIRECTORY_TAB, label: isAr ? "العودة إلى دليل العملاء" : "Back to customers" }}
      crumbs={[isAr ? "العملاء" : "Customers", customer.name, title]}
      title={title}
      description={isAr ? "التوصيل متاح داخل مدينة السويس فقط." : "Delivery is available inside Suez only."}
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit(save)}
      actions={
        <>
          <Button type="submit">
            <Save />
            {isAr ? "حفظ العنوان" : "Save address"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={DIRECTORY_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
    >
      <FormSection title={isAr ? "بيانات العنوان" : "Address"} className="md:grid-cols-2">
        <TextField control={control} name="label" required label={isAr ? "تسمية العنوان" : "Label"} placeholder={isAr ? "المنزل / العمل" : "Home / Work"} />
        <TextField control={control} name="recipient" required label={isAr ? "اسم المستلم" : "Recipient"} />
        <TextField control={control} name="phone" required dir="ltr" inputMode="tel" label={isAr ? "جوال المستلم" : "Recipient mobile"} />
        <Field className="gap-1.5">
          <FieldLabel htmlFor="address-city">{isAr ? "المدينة" : "City"}</FieldLabel>
          <Input id="address-city" readOnly value={isAr ? "السويس" : "Suez"} />
        </Field>
        <SelectField
          control={control}
          name="district"
          required
          label={isAr ? "المنطقة" : "District"}
          placeholder={isAr ? "اختر المنطقة" : "Choose a district"}
          options={SEED_SUEZ_DISTRICTS.map((d) => ({ value: d.ar, label: isAr ? d.ar : d.en }))}
        />
        <TextField control={control} name="street" required label={isAr ? "الشارع" : "Street"} />
        <TextField control={control} name="building" required label={isAr ? "رقم المبنى" : "Building"} />
        <TextField control={control} name="floor" label={isAr ? "الدور / الشقة" : "Floor / flat"} />
        <TextareaField control={control} name="instructions" className="md:col-span-2" label={isAr ? "تعليمات التوصيل" : "Delivery instructions"} />
        <CheckboxField control={control} name="isDefault" label={isAr ? "تعيين كعنوان افتراضي" : "Set as default"} />
      </FormSection>
    </AdminFormPage>
  );
}
