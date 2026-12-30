"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Save, UserRound } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAdmin } from "@/features/admin/admin-context";
import {
  CheckboxGroupField,
  ImageField,
  RadioCardsField,
  SelectField,
  TextField,
} from "@/features/admin/forms/form-fields";
import {
  AdminFormPage,
  FormSection,
  RecordNotFound,
  SummaryRow,
} from "@/features/admin/forms/form-page";
import {
  getBranchNames,
  getUserBranchIds,
  PERMISSION_ROWS,
  ROLE_LABELS,
  STATUS_LABELS,
  USERS_PATH,
} from "@/features/admin/users/user-shared";
import { Link, useRouter } from "@/i18n/navigation";
import { egyptianPhoneRegex } from "@/lib/validators";
import type { AdminUser, AdminUserRole, AdminUserStatus } from "@/types/admin";
import type { Locale } from "@/types/domain";

function makeUserSchema(takenEmails: string[]) {
  return z.object({
    name: z.string().trim().min(3, "minLength"),
    email: z
      .string()
      .trim()
      .min(1, "required")
      .email("invalidEmail")
      .refine((value) => !takenEmails.includes(value.toLowerCase()), "duplicateValue"),
    phone: z
      .string()
      .trim()
      .refine((value) => value === "" || egyptianPhoneRegex.test(value), "invalidPhone"),
    avatarUrl: z.string(),
    role: z.enum(["owner", "manager", "pharmacist", "inventory_staff", "customer_service"]),
    status: z.enum(["active", "pending_invite", "inactive", "suspended"]),
    branchIds: z.array(z.string()).min(1, "selectOne"),
  });
}

type UserFormValues = z.infer<ReturnType<typeof makeUserSchema>>;

const EMPTY_USER: UserFormValues = {
  name: "",
  email: "",
  phone: "",
  avatarUrl: "",
  role: "pharmacist",
  status: "pending_invite",
  branchIds: [],
};

export function AdminUserCreateView() {
  return <UserForm />;
}

export function AdminUserEditView({ userId }: { userId: string }) {
  const isAr = useLocale() === "ar";
  const user = useAdmin().users.find((item) => item.id === userId);
  if (!user) {
    return (
      <RecordNotFound
        back={{ href: USERS_PATH, label: isAr ? "العودة لقائمة المستخدمين" : "Back to users" }}
      />
    );
  }
  return <UserForm user={user} />;
}

function UserForm({ user }: { user?: AdminUser }) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const router = useRouter();
  const { users, roles, branches, addUser, updateUser } = useAdmin();

  const schema = React.useMemo(
    () =>
      makeUserSchema(
        users.filter((item) => item.id !== user?.id).map((item) => item.email.toLowerCase()),
      ),
    [users, user?.id],
  );
  const defaults: UserFormValues = user
    ? {
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatarUrl: user.avatarUrl ?? "",
        role: user.role,
        status: user.status,
        branchIds: getUserBranchIds(user.branches, branches),
      }
    : EMPTY_USER;
  const form = useForm<UserFormValues>({ resolver: zodResolver(schema), defaultValues: defaults });
  const { control } = form;
  const { isDirty, isSubmitting } = form.formState;

  const save = (values: UserFormValues, addAnother = false) => {
    const { branchIds, ...rest } = values;
    const record = { ...rest, branches: getBranchNames(branchIds, branches) };
    if (user) {
      updateUser(user.id, record);
      toast.success(isAr ? "تم تحديث بيانات المستخدم" : "User updated");
    } else {
      addUser(record);
      toast.success(isAr ? "تمت إضافة المستخدم وإرسال دعوة التفعيل" : "User added and invited");
    }
    if (addAnother) form.reset(EMPTY_USER);
    else router.push(USERS_PATH);
  };

  const listLabel = isAr ? "إدارة المستخدمين والصلاحيات" : "Users & Permissions";
  const title = user
    ? isAr
      ? "تعديل بيانات المستخدم"
      : "Edit user"
    : isAr
      ? "إضافة مستخدم جديد"
      : "Add new user";

  return (
    <AdminFormPage
      back={{ href: USERS_PATH, label: isAr ? "العودة لقائمة المستخدمين" : "Back to users" }}
      crumbs={[
        isAr ? "الرئيسية" : "Home",
        listLabel,
        user ? `${title}: ${user.name}` : title,
      ]}
      title={title}
      description={
        user
          ? isAr
            ? "تحديث المعلومات الشخصية، الدور الوظيفي، الفروع المخصصة، وحالة الحساب."
            : "Update personal details, role, assigned branches and account status."
          : isAr
            ? "إنشاء حساب موظف جديد وتحديد الدور الوظيفي ونطاق الوصول للفروع وإرسال دعوة التفعيل الآمنة."
            : "Create a staff account, pick a role and branch scope, and send a secure invite."
      }
      dirty={isDirty}
      onSubmit={form.handleSubmit((values) => save(values))}
      actions={
        user ? (
          <Button asChild variant="outline">
            <Link href={`${USERS_PATH}/${user.id}`}>
              <UserRound />
              {isAr ? "عرض الملف الشخصي" : "View profile"}
            </Link>
          </Button>
        ) : null
      }
      notice={
        user && isDirty ? (
          <Card className="flex-row items-center gap-3 border-warning bg-warning/10 p-3 text-sm">
            <Info className="size-4 shrink-0" />
            <p>
              {isAr
                ? `توجد تعديلات غير محفوظة على حساب «${user.name}» — سيتم طلب التأكيد قبل مغادرة الصفحة.`
                : `Unsaved changes on “${user.name}” — you will be asked before leaving.`}
            </p>
          </Card>
        ) : null
      }
      footer={
        user ? (
          <>
            <Button type="submit" disabled={isSubmitting}>
              <Save />
              {isAr ? "حفظ التغييرات" : "Save changes"}
            </Button>
            <Button type="button" variant="outline" disabled={!isDirty} onClick={() => form.reset()}>
              {isAr ? "إلغاء التعديلات" : "Discard changes"}
            </Button>
          </>
        ) : (
          <>
            <Button type="submit" disabled={isSubmitting}>
              <Save />
              {isAr ? "حفظ المستخدم" : "Save user"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={form.handleSubmit((values) => save(values, true))}
            >
              {isAr ? "حفظ وإضافة مستخدم آخر" : "Save and add another"}
            </Button>
            <Button asChild variant="ghost">
              <Link href={USERS_PATH}>{isAr ? "إلغاء" : "Cancel"}</Link>
            </Button>
          </>
        )
      }
      aside={
        <>
          <PermissionSummary control={control} />
          {user ? <ChangeLog control={control} original={defaults} /> : null}
        </>
      }
    >
      <FormSection
        title={
          user
            ? isAr
              ? "البيانات الشخصية وبيانات الاتصال"
              : "Personal and contact details"
            : isAr
              ? "أولًا: البيانات الشخصية"
              : "1. Personal details"
        }
        className="md:grid-cols-2"
      >
        <TextField
          control={control}
          name="name"
          required
          label={isAr ? "الاسم الكامل" : "Full name"}
          placeholder={isAr ? "مثال: د. أحمد عبد الرحمن" : "e.g. Dr. Ahmed Abdelrahman"}
        />
        <TextField
          control={control}
          name="email"
          required
          type="email"
          dir="ltr"
          label={isAr ? "البريد الإلكتروني المهني" : "Work email"}
          placeholder="name@alomran.eg"
        />
        <TextField
          control={control}
          name="phone"
          dir="ltr"
          inputMode="tel"
          label={isAr ? "رقم الهاتف" : "Phone"}
          placeholder="01000000000"
        />
        {user ? (
          <SelectField
            control={control}
            name="status"
            label={isAr ? "حالة الحساب" : "Account status"}
            options={(Object.keys(STATUS_LABELS) as AdminUserStatus[]).map((status) => ({
              value: status,
              label: STATUS_LABELS[status][locale],
            }))}
          />
        ) : (
          <ImageField
            control={control}
            name="avatarUrl"
            label={isAr ? "الصورة الشخصية (اختياري)" : "Photo (optional)"}
          />
        )}
      </FormSection>

      {user ? null : (
        <FormSection
          title={isAr ? "ثانيًا: بيانات الحساب والتفعيل الآمن" : "2. Account and secure activation"}
          className="md:grid-cols-2"
        >
          <Field className="gap-1.5">
            <FieldLabel htmlFor="user-initial-status">
              {isAr ? "حالة الحساب الأولية" : "Initial status"}
            </FieldLabel>
            <Input
              id="user-initial-status"
              readOnly
              value={isAr ? "دعوة معلقة (بانتظار التفعيل)" : "Pending invite (awaiting activation)"}
            />
          </Field>
          <Field className="gap-1.5">
            <FieldLabel htmlFor="user-activation">
              {isAr ? "طريقة التفعيل" : "Activation method"}
            </FieldLabel>
            <Input
              id="user-activation"
              readOnly
              value={
                isAr
                  ? "إرسال رابط دعوة آمن لتعيين كلمة المرور"
                  : "Secure invite link to set a password"
              }
            />
          </Field>
          <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground md:col-span-2">
            {isAr
              ? "لأسباب أمنية، لا يتم إنشاء أو عرض كلمات مرور نصية داخل لوحة التحكم؛ يتلقى الموظف دعوة تفعيل آمنة وفق نظام المصادقة المعتمد."
              : "For security, passwords are never created or shown in the dashboard; staff receive a secure activation invite."}
          </p>
        </FormSection>
      )}

      <FormSection
        title={
          user
            ? isAr
              ? "الدور الوظيفي والفروع المخصصة"
              : "Role and branches"
            : isAr
              ? "ثالثًا: الدور الوظيفي"
              : "3. Role"
        }
        description={isAr ? "الأدوار الخمسة المعتمدة" : "The five approved roles"}
      >
        <RadioCardsField
          control={control}
          name="role"
          required
          label={isAr ? "الدور الوظيفي المعين" : "Assigned role"}
          options={roles.map((role) => ({
            value: role.id,
            label: `${role.name[locale]} (${role.labelEn})`,
            description: role.description[locale],
          }))}
        />
      </FormSection>

      <FormSection
        title={isAr ? "رابعًا: الفروع المخصصة" : "4. Assigned branches"}
        action={
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() =>
              form.setValue(
                "branchIds",
                branches.map((branch) => branch.id),
                { shouldDirty: true, shouldValidate: true },
              )
            }
          >
            {isAr ? "تحديد كل الفروع المصرح بها" : "Select all branches"}
          </Button>
        }
      >
        <CheckboxGroupField
          control={control}
          name="branchIds"
          required
          label={isAr ? "الفروع" : "Branches"}
          options={branches.map((branch) => ({ value: branch.id, label: branch.name }))}
        />
        <SelectedBranches control={control} />
      </FormSection>
    </AdminFormPage>
  );
}

function SelectedBranches({ control }: { control: Control<UserFormValues> }) {
  const { branches } = useAdmin();
  const ids = useWatch({ control, name: "branchIds" });
  return (
    <div className="flex flex-wrap gap-1.5">
      {branches
        .filter((branch) => ids.includes(branch.id))
        .map((branch) => (
          <Badge key={branch.id} variant="secondary">
            {branch.name}
          </Badge>
        ))}
    </div>
  );
}

function PermissionSummary({ control }: { control: Control<UserFormValues> }) {
  const isAr = useLocale() === "ar";
  const { roles } = useAdmin();
  const role: AdminUserRole = useWatch({ control, name: "role" });
  const permissions = roles.find((item) => item.id === role)?.permissions ?? {};
  return (
    <Card className="gap-3 p-4">
      <h2 className="text-sm font-bold text-primary">
        {isAr ? "ملخص الصلاحيات المقترحة" : "Suggested permissions"}
      </h2>
      <Badge variant="info" className="w-fit">
        {ROLE_LABELS[role]}
      </Badge>
      <ul className="flex flex-col gap-1.5 text-xs">
        {PERMISSION_ROWS.filter((row) => permissions[row.key]).map((row) => (
          <li key={row.key}>✓ {isAr ? row.ar : row.en}</li>
        ))}
      </ul>
    </Card>
  );
}

function ChangeLog({
  control,
  original,
}: {
  control: Control<UserFormValues>;
  original: UserFormValues;
}) {
  const isAr = useLocale() === "ar";
  const { branches } = useAdmin();
  const values = useWatch({ control }) as UserFormValues;
  const names = (ids: string[]) => getBranchNames(ids, branches).join("، ") || "—";

  const rows = [
    { label: isAr ? "الاسم" : "Name", before: original.name, after: values.name },
    { label: isAr ? "البريد" : "Email", before: original.email, after: values.email },
    { label: isAr ? "الهاتف" : "Phone", before: original.phone, after: values.phone },
    { label: isAr ? "الدور" : "Role", before: ROLE_LABELS[original.role], after: ROLE_LABELS[values.role] },
    {
      label: isAr ? "الحالة" : "Status",
      before: STATUS_LABELS[original.status][isAr ? "ar" : "en"],
      after: STATUS_LABELS[values.status][isAr ? "ar" : "en"],
    },
    { label: isAr ? "الفروع" : "Branches", before: names(original.branchIds), after: names(values.branchIds) },
  ].filter((row) => row.before !== row.after);

  return (
    <>
      <Card className="gap-2 p-4">
        <h2 className="text-sm font-bold text-primary">
          {isAr ? "سجل التعديلات الحالية" : "Pending changes"}
        </h2>
        {rows.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            {isAr ? "لا توجد تعديلات بعد." : "Nothing changed yet."}
          </p>
        ) : (
          rows.map((row) => (
            <SummaryRow key={row.label} label={row.label}>
              <span className="text-xs">{row.after || "—"}</span>
            </SummaryRow>
          ))
        )}
      </Card>
      <Card className="gap-1 p-4">
        <h2 className="text-sm font-bold text-primary">
          {isAr ? "تأكيد المغادرة" : "Leave confirmation"}
        </h2>
        <p className="text-xs text-muted-foreground">
          {isAr
            ? "عند محاولة مغادرة الصفحة مع وجود تعديلات غير محفوظة، يظهر مربع حوار للتأكيد قبل تجاهل التغييرات."
            : "Leaving with unsaved changes asks for confirmation before discarding them."}
        </p>
      </Card>
    </>
  );
}
