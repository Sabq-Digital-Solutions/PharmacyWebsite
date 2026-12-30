"use client";

import * as React from "react";
import {
  Building2,
  Eye,
  Mail,
  Pencil,
  RotateCcw,
  Search,
  Shield,
  UserCheck,
  UserPlus,
  UserX,
  Users,
} from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {  } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
} from "@/components/ui/dialog";
import { useAdmin } from "@/features/admin/admin-context";
import {
  PERMISSION_ROWS,
  ROLE_LABELS,
  UserStatusBadge,
} from "@/features/admin/users/user-shared";
import { Link } from "@/i18n/navigation";
import type {  } from "@/types/admin";
import type { Locale } from "@/types/domain";

type UsersSubTab = "list" | "roles" | "branches" | "audit";

export function AdminUsersManagementView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const {
    users,
    roles,
    branches,
    auditLog,
    toggleUserStatus,
    toggleRolePermission,
  } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<UsersSubTab>("list");
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [selectedIds, setSelectedIds] = React.useState<string[]>(["usr-01", "usr-02"]);

  const filteredUsers = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (statusFilter !== "all" && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.includes(q)
      );
    });
  }, [users, search, roleFilter, statusFilter]);

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching Figma 28:1849 */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {isAr ? "إدارة المستخدمين والصلاحيات" : "Users & Roles"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl leading-8 font-bold text-primary">
              {isAr ? "إدارة المستخدمين والصلاحيات" : "Users & Permissions Management"}
            </h1>
            <Badge variant="info">
              {isAr ? "بيانات استرشادية توضيحية" : "Demo Data"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "إدارة حسابات الموظفين والأدوار والصلاحيات والوصول إلى الفروع."
              : "Manage staff accounts, RBAC roles, permissions, and Suez branch access."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setActiveTab("roles")}
            className="h-9 gap-1.5 border-info bg-card px-4 text-info hover:bg-info-soft"
          >
            <Shield className="size-4" />
            <span>{isAr ? "الأدوار والصلاحيات" : "Roles & Permissions"}</span>
          </Button>
          <Button asChild size="sm" className="h-9 gap-1.5 px-4 font-semibold">
            <Link href="/admin/users/new">
              <UserPlus className="size-4" />
              <span>{isAr ? "إضافة مستخدم جديد" : "Add New User"}</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Sub-Tabs matching Figma 28:1849 segmented bar */}
      <div className="no-scrollbar flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1">
        {(
          [
            { id: "list", ar: "قائمة المستخدمين", en: "Users Directory" },
            { id: "roles", ar: "الأدوار والصلاحيات", en: "Roles & Permissions" },
            { id: "branches", ar: "صلاحيات الفروع", en: "Branch Access" },
            { id: "audit", ar: "سجل النشاط والتدقيق", en: "Activity & Audit Log" },
          ] as const
        ).map((tab) => (
          <Button
            key={tab.id}
            type="button"
            size="sm"
            variant={activeTab === tab.id ? "default" : "ghost"}
            onClick={() => setActiveTab(tab.id)}
          >
            {isAr ? tab.ar : tab.en}
          </Button>
        ))}
      </div>

      {/* TAB 1: USERS DIRECTORY */}
      {activeTab === "list" ? (
        <>
          {/* 4 KPI Cards matching Figma 28:1849 */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {[
              { label: isAr ? "إجمالي المستخدمين" : "Total Users", val: users.length + 18, icon: Users, cls: "bg-secondary text-primary" },
              { label: isAr ? "المستخدمون النشطون" : "Active Users", val: 18, icon: UserCheck, cls: "bg-success-soft text-success" },
              { label: isAr ? "المستخدمون غير النشطين" : "Inactive Users", val: 3, icon: UserX, cls: "bg-secondary text-muted-foreground" },
              { label: isAr ? "الحسابات المعلقة للتفعيل" : "Pending Activation", val: 3, icon: Mail, cls: "bg-warning-soft text-warning" },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Card key={kpi.label} className="flex-row items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">{kpi.label}</span>
                    <span className="font-mono text-2xl font-bold text-primary">{kpi.val}</span>
                  </div>
                  <span className={`flex size-10 items-center justify-center rounded-lg ${kpi.cls}`}>
                    <Icon className="size-5" />
                  </span>
                </Card>
              );
            })}
          </div>

          {/* Filter Card */}
          <Card className="gap-3 rounded-xl border border-border bg-card p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="relative sm:col-span-2">
                <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    isAr
                      ? "ابحث بالاسم، البريد الإلكتروني، أو رقم الهاتف..."
                      : "Search by name, email, or phone..."
                  }
                  className="ps-9"
                />
              </div>

              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "كل الأدوار" : "All Roles"}</SelectItem>
                  <SelectItem value="owner">Owner</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="pharmacist">Pharmacist</SelectItem>
                  <SelectItem value="inventory_staff">Inventory Staff</SelectItem>
                  <SelectItem value="customer_service">Customer Service</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "كل الحالات" : "All Statuses"}</SelectItem>
                  <SelectItem value="active">{isAr ? "نشط" : "Active"}</SelectItem>
                  <SelectItem value="pending_invite">{isAr ? "دعوة معلقة" : "Pending"}</SelectItem>
                  <SelectItem value="inactive">{isAr ? "غير نشط" : "Inactive"}</SelectItem>
                  <SelectItem value="suspended">{isAr ? "موقوف" : "Suspended"}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  {isAr ? `محدد: ${selectedIds.length}` : `Selected: ${selectedIds.length}`}
                </Badge>
                {selectedIds.length > 0 ? (
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      selectedIds.forEach((id) => toggleUserStatus(id, "active"));
                      toast.success(isAr ? "تم تفعيل الحسابات المحددة" : "Selected accounts activated");
                    }}
                  >
                    {isAr ? "تفعيل المحدد" : "Activate Selected"}
                  </Button>
                ) : null}
              </div>

              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="gap-1 text-info"
                onClick={() => {
                  setSearch("");
                  setRoleFilter("all");
                  setStatusFilter("all");
                }}
              >
                <RotateCcw className="size-3.5" />
                <span>{isAr ? "مسح الكل" : "Clear All"}</span>
              </Button>
            </div>
          </Card>

          {/* Users Table */}
          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10" />
                    <TableHead>{isAr ? "اسم الموظف" : "Staff Name"}</TableHead>
                    <TableHead>{isAr ? "البريد الإلكتروني" : "Email"}</TableHead>
                    <TableHead>{isAr ? "رقم الهاتف" : "Phone"}</TableHead>
                    <TableHead>{isAr ? "الدور الوظيفي" : "Role"}</TableHead>
                    <TableHead>{isAr ? "الفروع المخصصة" : "Assigned Branches"}</TableHead>
                    <TableHead>{isAr ? "حالة الحساب" : "Status"}</TableHead>
                    <TableHead>{isAr ? "آخر تسجيل دخول" : "Last Login"}</TableHead>
                    <TableHead>{isAr ? "الإجراءات" : "Actions"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => {
                    const checked = selectedIds.includes(user.id);
                    return (
                      <TableRow key={user.id}>
                        <TableCell>
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(v) =>
                              setSelectedIds((prev) =>
                                v ? [...prev, user.id] : prev.filter((x) => x !== user.id)
                              )
                            }
                          />
                        </TableCell>
                        <TableCell className="font-bold text-primary">
                          {user.name}
                        </TableCell>
                        <TableCell className="font-mono text-xs">{user.email}</TableCell>
                        <TableCell className="font-mono text-xs">{user.phone}</TableCell>
                        <TableCell>
                          <Badge variant="info">{ROLE_LABELS[user.role]}</Badge>
                        </TableCell>
                        <TableCell className="text-xs">{user.branches.join("، ")}</TableCell>
                        <TableCell><UserStatusBadge status={user.status} /></TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {user.lastLogin}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button asChild variant="ghost" size="icon-xs">
                              <Link href={`/admin/users/${user.id}`} aria-label="View user">
                                <Eye className="size-4 text-info" />
                              </Link>
                            </Button>
                            <Button asChild variant="ghost" size="icon-xs">
                              <Link href={`/admin/users/${user.id}/edit`} aria-label="Edit user">
                                <Pencil className="size-4 text-primary" />
                              </Link>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>
        </>
      ) : null}

      {/* TAB 2: ROLES & PERMISSIONS MATRIX (28:3191) */}
      {activeTab === "roles" ? (
        <Card className="gap-4 rounded-xl border border-border bg-card p-5">
          <div>
            <h2 className="text-base font-bold text-primary">
              {isAr ? "مصفوفة الأدوار والصلاحيات (RBAC)" : "Roles & Permissions Matrix"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isAr
                ? "تحكم تفصيلي في صلاحيات كل دور وظيفي عبر وحدات لوحة التحكم."
                : "Granular permission matrix controlling access per role across dashboard modules."}
            </p>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الوحدة / الصلاحية" : "Module / Permission"}</TableHead>
                  {roles.map((r) => (
                    <TableHead key={r.id} className="text-center">
                      <div className="flex flex-col items-center gap-0.5">
                        <span className="font-bold text-primary">{r.name[locale]}</span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {r.labelEn} ({r.usersCount})
                        </span>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {PERMISSION_ROWS.map((perm) => (
                  <TableRow key={perm.key}>
                    <TableCell className="text-xs font-semibold text-foreground">
                      {isAr ? perm.ar : perm.en}
                    </TableCell>
                    {roles.map((role) => (
                      <TableCell key={role.id} className="text-center">
                        <div className="flex justify-center">
                          <Switch
                            checked={Boolean(role.permissions[perm.key])}
                            disabled={role.id === "owner"}
                            onCheckedChange={() => {
                              toggleRolePermission(role.id, perm.key);
                              toast.success(
                                isAr ? "تم تحديث الصلاحية" : "Permission updated"
                              );
                            }}
                          />
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* TAB 3: BRANCH ACCESS MANAGEMENT (28:3830) */}
      {activeTab === "branches" ? (
        <Card className="gap-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-primary">
                {isAr ? "صلاحيات الوصول للفروع والمخزن المركزي" : "Branch Access Scope"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {isAr
                  ? "تحديد الفروع المصرح لكل موظف بالاطلاع على بياناتها أو تنفيذ عمليات عليها."
                  : "Assign authorized Suez branches and central warehouse per staff member."}
              </p>
            </div>
            <Badge variant="info" className="gap-1">
              <Building2 className="size-3.5" />
              <span>{branches.length} {isAr ? "مواقع" : "locations"}</span>
            </Badge>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {branches.map((branch) => {
              const assigned = users.filter(
                (u) =>
                  u.role === "owner" ||
                  u.branches.some((bn) => bn.includes(branch.name.split(" ")[1] ?? branch.name))
              );
              return (
                <div
                  key={branch.id}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-primary">{branch.name}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">{branch.code}</p>
                    </div>
                    <Badge variant={branch.status === "active" ? "success" : "outline"}>
                      {branch.status === "active" ? (isAr ? "نشط" : "Active") : isAr ? "مغلق" : "Inactive"}
                    </Badge>
                  </div>
                  <div className="flex flex-col gap-1.5 border-t border-border pt-2.5 text-xs">
                    <span className="font-semibold text-muted-foreground">
                      {isAr ? "الموظفون المصرح لهم:" : "Authorized Staff:"}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {assigned.map((u) => (
                        <Badge key={u.id} variant="secondary">
                          {u.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : null}

      {/* TAB 4: AUDIT LOG (28:4251) */}
      {activeTab === "audit" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-bold text-primary">
              {isAr ? "سجل نشاط المستخدمين والتدقيق" : "User Activity & Audit Log"}
            </h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isAr ? "المستخدم" : "Actor"}</TableHead>
                <TableHead>{isAr ? "الوحدة" : "Module"}</TableHead>
                <TableHead>{isAr ? "الإجراء" : "Action"}</TableHead>
                <TableHead>{isAr ? "المرجع" : "Target"}</TableHead>
                <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                <TableHead>{isAr ? "الوقت" : "Time"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLog.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-bold text-primary">{row.actor}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{row.module}</Badge>
                  </TableCell>
                  <TableCell className="text-xs">{row.action}</TableCell>
                  <TableCell className="font-mono text-xs">{row.target}</TableCell>
                  <TableCell className="text-xs">{row.branch}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{row.timestamp}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}

    </div>
  );
}
