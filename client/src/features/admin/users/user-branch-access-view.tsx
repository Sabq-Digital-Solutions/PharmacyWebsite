"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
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
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import {
  CheckboxField,
  CheckboxGroupField,
  RadioCardsField,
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
  ROLE_LABELS,
  USERS_PATH,
  UserStatusBadge,
} from "@/features/admin/users/user-shared";
import { Link, useRouter } from "@/i18n/navigation";
import type { AdminUser } from "@/types/admin";

const BRANCH_PERMISSIONS = [
  { key: "stock", ar: "إدارة مخزون الفرع", en: "Manage branch stock" },
  { key: "orders", ar: "معالجة طلبات الفرع", en: "Process branch orders" },
  { key: "reports", ar: "عرض تقارير الفرع", en: "View branch reports" },
  { key: "counts", ar: "اعتماد تسويات الجرد", en: "Approve stock adjustments" },
];

const accessSchema = z
  .object({
    scope: z.enum(["none", "selected", "all"]),
    enabled: z.record(z.string(), z.boolean()),
    permissions: z.record(z.string(), z.array(z.string())),
  })
  .refine((data) => data.scope !== "selected" || Object.values(data.enabled).some(Boolean), {
    path: ["scope"],
    message: "selectOne",
  });

type AccessValues = z.infer<typeof accessSchema>;
type BranchPermissions = Record<string, Record<string, string[]>>;

export function AdminUserBranchAccessView({ userId }: { userId: string }) {
  const isAr = useLocale() === "ar";
  const user = useAdmin().users.find((item) => item.id === userId);
  if (!user) {
    return (
      <RecordNotFound
        back={{ href: USERS_PATH, label: isAr ? "العودة لقائمة المستخدمين" : "Back to users" }}
      />
    );
  }
  return <BranchAccessForm user={user} />;
}

function BranchAccessForm({ user }: { user: AdminUser }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const { users, branches, updateUser } = useAdmin();
  const [saved, setSaved] = useAdminState<BranchPermissions>("users.branchPermissions", {});

  const assignedIds = getUserBranchIds(user.branches, branches);
  const defaults: AccessValues = {
    scope:
      assignedIds.length === 0
        ? "none"
        : assignedIds.length === branches.length
          ? "all"
          : "selected",
    enabled: Object.fromEntries(
      branches.map((branch) => [branch.id, assignedIds.includes(branch.id)]),
    ),
    permissions: Object.fromEntries(
      branches.map((branch) => [branch.id, saved[user.id]?.[branch.id] ?? ["orders", "reports"]]),
    ),
  };
  const form = useForm<AccessValues>({
    resolver: zodResolver(accessSchema),
    defaultValues: defaults,
  });
  const { control } = form;
  const { isDirty } = form.formState;
  const profileHref = `${USERS_PATH}/${user.id}`;

  const save = (values: AccessValues) => {
    const ids = branches
      .map((branch) => branch.id)
      .filter(
        (id) => values.scope === "all" || (values.scope === "selected" && values.enabled[id]),
      );
    updateUser(user.id, { email: user.email, branches: getBranchNames(ids, branches) });
    setSaved((prev) => ({ ...prev, [user.id]: values.permissions }));
    toast.success(isAr ? "تم حفظ صلاحيات الفروع" : "Branch access saved");
    router.push(profileHref);
  };

  return (
    <AdminFormPage
      back={{ href: profileHref, label: isAr ? "العودة لملف المستخدم" : "Back to profile" }}
      crumbs={[
        isAr ? "الرئيسية" : "Home",
        isAr ? "إدارة المستخدمين والصلاحيات" : "Users & Permissions",
        isAr ? "صلاحيات الوصول للفروع" : "Branch access",
      ]}
      title={isAr ? "صلاحيات الوصول للفروع" : "Branch access"}
      description={
        isAr
          ? "تعيين الفروع المصرح بها للموظفين وتخصيص صلاحيات التشغيل على مستوى كل فرع."
          : "Assign authorised branches and tune what can be done in each one."
      }
      dirty={isDirty}
      onSubmit={form.handleSubmit(save)}
      actions={
        <>
          <Button type="submit">
            <Save />
            {isAr ? "حفظ صلاحيات الفروع" : "Save access"}
          </Button>
          <Button type="button" variant="outline" disabled={!isDirty} onClick={() => form.reset()}>
            {isAr ? "إلغاء التعديلات" : "Discard changes"}
          </Button>
        </>
      }
      aside={
        <Card className="gap-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-primary">{user.name}</h2>
            <UserStatusBadge status={user.status} />
          </div>
          <p className="text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</p>
          <ScopeSummary control={control} />
          <p className="text-xs text-muted-foreground">
            {isAr
              ? "اختيار «بدون وصول للفروع» يمنع الموظف من عرض أو تنفيذ أي عمليات تشغيلية مرتبطة ببيانات الفروع."
              : "“No branch access” blocks every branch-related operation."}
          </p>
        </Card>
      }
    >
      <FormSection title={isAr ? "نطاق الوصول للفروع" : "Access scope"}>
        <RadioCardsField
          control={control}
          name="scope"
          label={isAr ? "الموظف المحدد" : "Selected employee"}
          description={`${user.name} — ${ROLE_LABELS[user.role]}`}
          optionsClassName="md:grid-cols-3"
          options={[
            { value: "all", label: isAr ? "جميع الفروع المصرح بها" : "All branches" },
            { value: "selected", label: isAr ? "فروع محددة" : "Selected branches" },
            { value: "none", label: isAr ? "بدون وصول للفروع" : "No branch access" },
          ]}
        />
      </FormSection>

      <BranchList control={control} />

      <FormSection title={isAr ? "ملخص وصول الموظفين للفروع" : "Staff access summary"}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{isAr ? "الموظف" : "Employee"}</TableHead>
              <TableHead>{isAr ? "الدور الوظيفي" : "Role"}</TableHead>
              <TableHead>{isAr ? "الفروع المعيّنة" : "Branches"}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">
                  <Link
                    href={`${USERS_PATH}/${item.id}/branch-access`}
                    className="text-primary hover:underline"
                  >
                    {item.name}
                  </Link>
                </TableCell>
                <TableCell className="text-xs">{ROLE_LABELS[item.role]}</TableCell>
                <TableCell className="text-xs whitespace-normal">
                  {item.branches.join("، ") || "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </FormSection>
    </AdminFormPage>
  );
}

function ScopeSummary({ control }: { control: Control<AccessValues> }) {
  const isAr = useLocale() === "ar";
  const { branches } = useAdmin();
  const scope = useWatch({ control, name: "scope" });
  const enabled = useWatch({ control, name: "enabled" });
  const count =
    scope === "all"
      ? branches.length
      : scope === "none"
        ? 0
        : Object.values(enabled).filter(Boolean).length;
  return (
    <SummaryRow label={isAr ? "نطاق الوصول الحالي" : "Current scope"}>
      {isAr ? `${count} من ${branches.length}` : `${count} of ${branches.length}`}
    </SummaryRow>
  );
}

function BranchList({ control }: { control: Control<AccessValues> }) {
  const isAr = useLocale() === "ar";
  const { branches } = useAdmin();
  const scope = useWatch({ control, name: "scope" });
  const enabled = useWatch({ control, name: "enabled" });

  if (scope === "none") return null;

  return (
    <FormSection
      title={isAr ? "الفروع المعيّنة والصلاحيات الخاصة بكل فرع" : "Branches and local permissions"}
      description={
        isAr
          ? "فعّل الفرع ثم خصص صلاحيات التشغيل المحلية إذا اختلفت عن الدور الافتراضي."
          : "Enable a branch, then adjust its local permissions if they differ from the role."
      }
    >
      {branches.map((branch) => {
        const active = scope === "all" || enabled[branch.id];
        return (
          <div key={branch.id} className="flex flex-col gap-2 rounded-lg border border-border p-3">
            <div className="flex items-center justify-between gap-2">
              <CheckboxField
                control={control}
                name={`enabled.${branch.id}`}
                label={branch.name}
                disabled={scope === "all"}
                className="border-0 p-0 has-data-[state=checked]:bg-transparent"
              />
              <Badge variant={active ? "success" : "outline"}>
                {active ? (isAr ? "وصول مفعل" : "Enabled") : isAr ? "غير معيّن" : "Not assigned"}
              </Badge>
            </div>
            {active ? (
              <CheckboxGroupField
                control={control}
                name={`permissions.${branch.id}`}
                label={isAr ? "صلاحيات الفرع" : "Branch permissions"}
                options={BRANCH_PERMISSIONS.map((permission) => ({
                  value: permission.key,
                  label: isAr ? permission.ar : permission.en,
                }))}
              />
            ) : null}
          </div>
        );
      })}
    </FormSection>
  );
}
