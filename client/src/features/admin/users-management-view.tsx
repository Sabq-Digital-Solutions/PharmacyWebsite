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
  ShieldCheck,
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
import { Label } from "@/components/ui/label";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdmin } from "@/features/admin/admin-context";
import type { AdminUser, AdminUserRole, AdminUserStatus } from "@/types/admin";
import type { Locale } from "@/types/domain";

type UsersSubTab = "list" | "roles" | "branches" | "audit";

const ROLE_LABELS: Record<AdminUserRole, string> = {
  owner: "Owner",
  manager: "Manager",
  pharmacist: "Pharmacist",
  inventory_staff: "Inventory Staff",
  customer_service: "Customer Service / Staff",
};

const PERMISSION_ROWS = [
  { key: "overview", ar: "نظرة عامة ومؤشرات الأداء", en: "Dashboard Overview" },
  { key: "users", ar: "إدارة المستخدمين والصلاحيات", en: "Users & Roles" },
  { key: "products", ar: "إدارة المنتجات والكتالوج", en: "Products & Catalog" },
  { key: "inventory", ar: "إدارة المخزون والتحويلات", en: "Inventory & Transfers" },
  { key: "orders", ar: "إدارة الطلبات والتجهيز", en: "Orders & Fulfillment" },
  { key: "pharmacist_review", ar: "اعتماد ومراجعة الروشتات الطبية", en: "Pharmacist Rx Review" },
  { key: "insurance_review", ar: "مراجعة طلبات التأمين الطبي", en: "Insurance Claims Review" },
  { key: "branches", ar: "إدارة الفروع والمخزن المركزي", en: "Branches & Warehouse" },
  { key: "pos", ar: "تكامل أنظمة نقاط البيع POS", en: "POS Integration" },
  { key: "reports", ar: "التقارير والتحليلات المالية", en: "Reports & Analytics" },
];

export function AdminUsersManagementView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const {
    users,
    roles,
    branches,
    auditLog,
    addUser,
    updateUser,
    toggleUserStatus,
    toggleRolePermission,
  } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<UsersSubTab>("list");
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [selectedIds, setSelectedIds] = React.useState<string[]>(["usr-01", "usr-02"]);

  // Add / Edit / Details modals
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<AdminUser | null>(null);
  const [viewingUser, setViewingUser] = React.useState<AdminUser | null>(null);

  const [fName, setFName] = React.useState("");
  const [fEmail, setFEmail] = React.useState("");
  const [fPhone, setFPhone] = React.useState("");
  const [fRole, setFRole] = React.useState<AdminUserRole>("pharmacist");
  const [fBranch, setFBranch] = React.useState("فرع حي الأربعين");
  const [fStatus, setFStatus] = React.useState<AdminUserStatus>("active");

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

  const openAddModal = () => {
    setEditingUser(null);
    setFName("");
    setFEmail("");
    setFPhone("");
    setFRole("pharmacist");
    setFBranch("فرع حي الأربعين");
    setFStatus("active");
    setFormOpen(true);
  };

  const openEditModal = (u: AdminUser) => {
    setEditingUser(u);
    setFName(u.name);
    setFEmail(u.email);
    setFPhone(u.phone);
    setFRole(u.role);
    setFBranch(u.branches[0] ?? "فرع حي الأربعين");
    setFStatus(u.status);
    setFormOpen(true);
  };

  const handleSaveUser = () => {
    if (!fName.trim() || !/^\S+@\S+\.\S+$/.test(fEmail.trim())) {
      toast.error(isAr ? "يرجى إدخال الاسم وبريد إلكتروني صحيح" : "Enter a name and a valid email");
      return;
    }
    if (!/^01[0125][0-9]{8}$/.test(fPhone.trim())) {
      toast.error(isAr ? "يرجى إدخال رقم موبايل مصري صحيح" : "Enter a valid Egyptian mobile number");
      return;
    }
    if (editingUser) {
      updateUser(editingUser.id, {
        name: fName.trim(),
        email: fEmail.trim(),
        phone: fPhone.trim(),
        role: fRole,
        branches: [fBranch],
        status: fStatus,
      });
      toast.success(isAr ? "تم تحديث بيانات المستخدم" : "User updated");
    } else {
      addUser({
        name: fName.trim(),
        email: fEmail.trim(),
        phone: fPhone.trim(),
        role: fRole,
        branches: [fBranch],
        status: fStatus,
      });
      toast.success(isAr ? "تمت إضافة المستخدم بنجاح" : "User created");
    }
    setFormOpen(false);
  };

  const statusBadge = (status: AdminUserStatus) => {
    if (status === "active")
      return <Badge variant="success">{isAr ? "نشط" : "Active"}</Badge>;
    if (status === "pending_invite")
      return <Badge variant="warning">{isAr ? "دعوة معلقة" : "Pending Invite"}</Badge>;
    if (status === "suspended")
      return <Badge variant="destructive">{isAr ? "موقوف / معطل" : "Suspended"}</Badge>;
    return <Badge variant="outline">{isAr ? "غير نشط" : "Inactive"}</Badge>;
  };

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
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={openAddModal}
            className="h-9 gap-1.5 px-4 font-semibold"
          >
            <UserPlus className="size-4" />
            <span>{isAr ? "إضافة مستخدم جديد" : "Add New User"}</span>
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
                        <TableCell>{statusBadge(user.status)}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {user.lastLogin}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              aria-label="View user"
                              onClick={() => setViewingUser(user)}
                            >
                              <Eye className="size-4 text-info" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              aria-label="Edit user"
                              onClick={() => openEditModal(user)}
                            >
                              <Pencil className="size-4 text-primary" />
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

      {/* Add / Edit User Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingUser
                ? isAr
                  ? "تعديل بيانات المستخدم"
                  : "Edit User"
                : isAr
                  ? "إضافة مستخدم جديد"
                  : "Add New User"}
            </DialogTitle>
            <DialogDescription>
              {isAr
                ? "حدد بيانات الموظف والدور الوظيفي والفروع المصرح بها."
                : "Set staff member profile, role, and authorized branch."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "الاسم بالكامل" : "Full Name"}</Label>
              <Input value={fName} onChange={(e) => setFName(e.target.value)} placeholder="د. أحمد علي" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "البريد الإلكتروني" : "Email"}</Label>
                <Input dir="ltr" value={fEmail} onChange={(e) => setFEmail(e.target.value)} placeholder="name@alomran.eg" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "رقم الموبايل" : "Phone"}</Label>
                <Input dir="ltr" value={fPhone} onChange={(e) => setFPhone(e.target.value)} placeholder="010XXXXXXXX" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "الدور الوظيفي" : "Role"}</Label>
                <Select value={fRole} onValueChange={(v) => setFRole(v as AdminUserRole)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="owner">Owner</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="pharmacist">Pharmacist</SelectItem>
                    <SelectItem value="inventory_staff">Inventory Staff</SelectItem>
                    <SelectItem value="customer_service">Customer Service</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "الفرع الرئيسي" : "Primary Branch"}</Label>
                <Select value={fBranch} onValueChange={setFBranch}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="جميع الفروع (4)">{isAr ? "جميع الفروع (4)" : "All Branches"}</SelectItem>
                    {branches.map((b) => (
                      <SelectItem key={b.id} value={b.name}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "حالة الحساب" : "Account Status"}</Label>
              <Select value={fStatus} onValueChange={(v) => setFStatus(v as AdminUserStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">{isAr ? "نشط" : "Active"}</SelectItem>
                  <SelectItem value="pending_invite">{isAr ? "دعوة معلقة" : "Pending Invite"}</SelectItem>
                  <SelectItem value="inactive">{isAr ? "غير نشط" : "Inactive"}</SelectItem>
                  <SelectItem value="suspended">{isAr ? "موقوف" : "Suspended"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button onClick={handleSaveUser}>
              {editingUser ? (isAr ? "حفظ التعديلات" : "Save") : isAr ? "إضافة المستخدم" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View User Details Dialog */}
      <Dialog open={Boolean(viewingUser)} onOpenChange={(o) => !o && setViewingUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-info" />
              <span>{viewingUser?.name}</span>
            </DialogTitle>
            <DialogDescription>{viewingUser?.email}</DialogDescription>
          </DialogHeader>
          {viewingUser ? (
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-background p-4 text-xs">
              <div>
                <span className="text-muted-foreground">{isAr ? "الدور" : "Role"}</span>
                <p className="mt-0.5 font-bold text-primary">{ROLE_LABELS[viewingUser.role]}</p>
              </div>
              <div>
                <span className="text-muted-foreground">{isAr ? "الحالة" : "Status"}</span>
                <div className="mt-0.5">{statusBadge(viewingUser.status)}</div>
              </div>
              <div>
                <span className="text-muted-foreground">{isAr ? "الهاتف" : "Phone"}</span>
                <p className="mt-0.5 font-mono font-semibold">{viewingUser.phone}</p>
              </div>
              <div>
                <span className="text-muted-foreground">{isAr ? "آخر دخول" : "Last Login"}</span>
                <p className="mt-0.5 font-mono">{viewingUser.lastLogin}</p>
              </div>
              <div className="col-span-2">
                <span className="text-muted-foreground">{isAr ? "الفروع المصرح بها" : "Branches"}</span>
                <p className="mt-0.5 font-semibold text-primary">
                  {viewingUser.branches.join(" • ")}
                </p>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewingUser(null)}>
              {isAr ? "إغلاق" : "Close"}
            </Button>
            {viewingUser ? (
              <Button
                variant={viewingUser.status === "active" ? "destructive" : "default"}
                onClick={() => {
                  const next = viewingUser.status === "active" ? "suspended" : "active";
                  toggleUserStatus(viewingUser.id, next);
                  setViewingUser(null);
                  toast.success(isAr ? "تم تحديث حالة الحساب" : "Status updated");
                }}
              >
                {viewingUser.status === "active"
                  ? isAr
                    ? "إيقاف الحساب"
                    : "Suspend"
                  : isAr
                    ? "تفعيل الحساب"
                    : "Activate"}
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
