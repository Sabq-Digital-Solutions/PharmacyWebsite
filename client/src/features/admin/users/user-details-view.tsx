"use client";

import * as React from "react";
import { Building2, KeyRound, Pencil, Shield, UserCheck, UserX } from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdmin } from "@/features/admin/admin-context";
import { AdminFormPage, FormSection, RecordNotFound } from "@/features/admin/forms/form-page";
import {
  getUserBranchIds,
  PERMISSION_ROWS,
  ROLE_LABELS,
  USERS_PATH,
  UserStatusBadge,
} from "@/features/admin/users/user-shared";
import { Link } from "@/i18n/navigation";
import type { AdminUser } from "@/types/admin";
import type { Locale } from "@/types/domain";

export function AdminUserDetailsView({ userId }: { userId: string }) {
  const isAr = useLocale() === "ar";
  const user = useAdmin().users.find((item) => item.id === userId);
  if (!user) {
    return (
      <RecordNotFound
        back={{ href: USERS_PATH, label: isAr ? "العودة لقائمة المستخدمين" : "Back to users" }}
      />
    );
  }
  return <UserDetails user={user} />;
}

function UserDetails({ user }: { user: AdminUser }) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { roles, branches, auditLog, toggleUserStatus } = useAdmin();
  const [confirming, setConfirming] = React.useState(false);

  const role = roles.find((item) => item.id === user.role);
  const branchIds = getUserBranchIds(user.branches, branches);
  const assigned = branches.filter((branch) => branchIds.includes(branch.id));
  const allowed = PERMISSION_ROWS.filter((row) => role?.permissions[row.key]);
  const restricted = PERMISSION_ROWS.filter((row) => !role?.permissions[row.key]);
  const activity = auditLog.filter((row) => row.target === user.email || row.actor === user.name);
  const isActive = user.status === "active";
  const editHref = `${USERS_PATH}/${user.id}/edit`;
  const accessHref = `${USERS_PATH}/${user.id}/branch-access`;

  return (
    <AdminFormPage
      back={{ href: USERS_PATH, label: isAr ? "العودة لقائمة المستخدمين" : "Back to users" }}
      crumbs={[
        isAr ? "الرئيسية" : "Home",
        isAr ? "إدارة المستخدمين والصلاحيات" : "Users & Permissions",
        isAr ? "تفاصيل المستخدم" : "User details",
      ]}
      title={isAr ? "ملف المستخدم والصلاحيات" : "User profile and permissions"}
      actions={
        <Button asChild>
          <Link href={editHref}>
            <Pencil />
            {isAr ? "تعديل البيانات" : "Edit"}
          </Link>
        </Button>
      }
      aside={
        <Card className="gap-2 p-4">
          <h2 className="text-sm font-bold text-primary">
            {isAr ? "إدارة الحساب والأمان" : "Account and security"}
          </h2>
          <Button asChild variant="outline">
            <Link href={editHref}>
              <Shield />
              {isAr ? "تغيير الدور الوظيفي" : "Change role"}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={accessHref}>
              <Building2 />
              {isAr ? "إدارة الفروع المخصصة" : "Manage branches"}
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.success(
                isAr
                  ? `تم إرسال رابط إعادة التعيين إلى ${user.email} (محاكاة)`
                  : `Reset link sent to ${user.email} (mock)`,
              )
            }
          >
            <KeyRound />
            {isAr ? "إرسال رابط إعادة تعيين كلمة المرور" : "Send password reset link"}
          </Button>
          <Button variant={isActive ? "destructive" : "default"} onClick={() => setConfirming(true)}>
            {isActive ? <UserX /> : <UserCheck />}
            {isActive
              ? isAr
                ? "تعطيل أو إيقاف الحساب"
                : "Suspend account"
              : isAr
                ? "تفعيل الحساب"
                : "Activate account"}
          </Button>
          <p className="text-xs text-muted-foreground">
            {isAr
              ? "ملاحظة: تعطيل الحساب يمنع تسجيل الدخول دون حذف السجلات التاريخية أو مراجعات الصيدلي السابقة."
              : "Suspending blocks sign-in without deleting history or past pharmacist reviews."}
          </p>
        </Card>
      }
    >
      <Card className="flex-row flex-wrap items-center gap-4 p-5">
        <Avatar className="size-14">
          {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt="" /> : null}
          <AvatarFallback>{user.name.replace(/^\S+\.\s*/, "").slice(0, 2)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-primary">{user.name}</h2>
            <Badge variant="info">{ROLE_LABELS[user.role]}</Badge>
            <UserStatusBadge status={user.status} />
          </div>
          <p dir="ltr" className="text-sm text-muted-foreground rtl:text-end">
            {user.email} • {user.phone || "—"}
          </p>
        </div>
        <div className="ms-auto flex gap-6 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">{isAr ? "آخر تسجيل دخول" : "Last sign-in"}</p>
            <p className="font-medium">{user.lastLogin}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{isAr ? "تاريخ إنشاء الحساب" : "Created"}</p>
            <p className="font-medium">{user.createdAt}</p>
          </div>
        </div>
      </Card>

      <FormSection
        title={isAr ? "الفروع المخصصة ونطاق الوصول" : "Assigned branches and scope"}
        action={
          <Button asChild variant="link" size="sm">
            <Link href={accessHref}>{isAr ? "إدارة الوصول للفروع" : "Manage access"}</Link>
          </Button>
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
              <TableHead>{isAr ? "حالة الوصول" : "Access"}</TableHead>
              <TableHead>{isAr ? "نطاق الصلاحية" : "Scope"}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assigned.map((branch) => (
              <TableRow key={branch.id}>
                <TableCell className="font-medium">{branch.name}</TableCell>
                <TableCell>
                  <Badge variant="success">{isAr ? "مفعل" : "Enabled"}</Badge>
                </TableCell>
                <TableCell className="text-xs whitespace-normal text-muted-foreground">
                  {role?.description[locale]}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </FormSection>

      <FormSection
        title={isAr ? "ملخص الصلاحيات الفعلية" : "Effective permissions"}
        className="md:grid-cols-2"
      >
        <div className="flex flex-col gap-1.5 rounded-lg border border-border p-3 text-sm">
          <h3 className="font-bold text-primary">
            {isAr ? "الوحدات والإجراءات المسموحة" : "Allowed"}
          </h3>
          {allowed.map((row) => (
            <p key={row.key}>✓ {isAr ? row.ar : row.en}</p>
          ))}
        </div>
        <div className="flex flex-col gap-1.5 rounded-lg border border-border p-3 text-sm">
          <h3 className="font-bold text-destructive">
            {isAr ? "إجراءات مقيدة أو محظورة" : "Restricted"}
          </h3>
          {restricted.length === 0 ? (
            <p className="text-muted-foreground">—</p>
          ) : (
            restricted.map((row) => (
              <p key={row.key} className="text-muted-foreground">
                ✕ {isAr ? row.ar : row.en}
              </p>
            ))
          )}
        </div>
      </FormSection>

      <FormSection title={isAr ? "سجل النشاط" : "Activity"}>
        {activity.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {isAr ? "لا يوجد نشاط مسجل." : "No recorded activity."}
          </p>
        ) : (
          <ul className="flex flex-col gap-2 text-sm">
            {activity.map((row) => (
              <li key={row.id} className="flex justify-between gap-3">
                <span>{row.action}</span>
                <span className="text-muted-foreground">{row.timestamp}</span>
              </li>
            ))}
          </ul>
        )}
      </FormSection>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isActive
                ? isAr
                  ? "إيقاف الحساب؟"
                  : "Suspend account?"
                : isAr
                  ? "تفعيل الحساب؟"
                  : "Activate account?"}
            </DialogTitle>
            <DialogDescription>{user.name}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirming(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              variant={isActive ? "destructive" : "default"}
              onClick={() => {
                toggleUserStatus(user.id, isActive ? "suspended" : "active");
                setConfirming(false);
                toast.success(isAr ? "تم تحديث حالة الحساب" : "Account status updated");
              }}
            >
              {isAr ? "تأكيد" : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminFormPage>
  );
}
