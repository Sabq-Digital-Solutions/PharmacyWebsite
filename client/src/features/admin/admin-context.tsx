"use client";

import * as React from "react";
import {
  ADMIN_SEED_AUDIT_LOG,
  ADMIN_SEED_BRANCHES,
  ADMIN_SEED_BRANDS,
  ADMIN_SEED_CATEGORIES,
  ADMIN_SEED_CUSTOMERS,
  ADMIN_SEED_IMPORT_JOBS,
  ADMIN_SEED_INSURANCE_CLAIMS,
  ADMIN_SEED_INVENTORY,
  ADMIN_SEED_NOTIFICATIONS,
  ADMIN_SEED_OFFERS_COUPONS,
  ADMIN_SEED_ORDERS,
  ADMIN_SEED_POS_BATCHES,
  ADMIN_SEED_POS_FAILED,
  ADMIN_SEED_PRODUCTS,
  ADMIN_SEED_ROLES,
  ADMIN_SEED_TRANSFERS,
  ADMIN_SEED_USERS,
} from "@/data/admin-seed";
import { canAccessPath } from "@/lib/admin-access";
import type {
  AdminAuditEntry,
  AdminBranch,
  AdminBrandItem,
  AdminCategoryItem,
  AdminCustomer,
  AdminImportJob,
  AdminInsuranceClaim,
  AdminInsuranceStatus,
  AdminInventoryRecord,
  AdminNotificationItem,
  AdminOfferCoupon,
  AdminOrder,
  AdminOrderStatus,
  AdminPosBatch,
  AdminPosFailedRecord,
  AdminProduct,
  AdminRoleDefinition,
  AdminStaffIdentity,
  AdminStockTransfer,
  AdminTransferStatus,
  AdminUser,
  AdminUserRole,
  AdminUserStatus,
} from "@/types/admin";

type AuditEntryInput = Omit<AdminAuditEntry, "id" | "timestamp" | "actor">;

/** A stock record with a new physical balance and the figures derived from it. */
function withStock(rec: AdminInventoryRecord, physical: number): AdminInventoryRecord {
  const physicalQty = Math.max(0, physical);
  const availableQty = Math.max(0, physicalQty - rec.reservedQty);
  return {
    ...rec,
    physicalQty,
    availableQty,
    status:
      availableQty === 0
        ? "out_of_stock"
        : availableQty < rec.minThreshold
          ? "low_stock"
          : "in_stock",
    lastMovement: "2026-12-27 16:45",
  };
}

interface AdminContextValue {
  staff: AdminStaffIdentity;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  selectedBranchId: string;
  setSelectedBranchId: (id: string) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  lastRefreshedAt: string;
  refreshData: () => void;

  branches: AdminBranch[];
  addBranch: (b: Omit<AdminBranch, "id">) => void;
  updateBranch: (id: string, patch: Partial<AdminBranch>) => void;

  users: AdminUser[];
  roles: AdminRoleDefinition[];
  addUser: (u: Omit<AdminUser, "id" | "lastLogin" | "createdAt">) => void;
  updateUser: (id: string, patch: Partial<AdminUser>) => void;
  toggleUserStatus: (id: string, status: AdminUserStatus) => void;
  toggleRolePermission: (roleId: AdminUserRole, permKey: string) => void;

  products: AdminProduct[];
  categories: AdminCategoryItem[];
  brands: AdminBrandItem[];
  importJobs: AdminImportJob[];
  addProduct: (p: Omit<AdminProduct, "id" | "updatedAt">) => void;
  updateProduct: (id: string, patch: Partial<AdminProduct>) => void;
  addCategory: (c: Omit<AdminCategoryItem, "id">) => void;
  addBrand: (b: Omit<AdminBrandItem, "id">) => void;
  updateCategory: (id: string, patch: Partial<AdminCategoryItem>) => void;
  updateBrand: (id: string, patch: Partial<AdminBrandItem>) => void;
  addImportJob: (j: Omit<AdminImportJob, "id" | "createdAt">) => void;

  inventory: AdminInventoryRecord[];
  transfers: AdminStockTransfer[];
  adjustStock: (recordId: string, delta: number, reason: string) => void;
  createTransfer: (
    t: Omit<AdminStockTransfer, "id" | "reference" | "createdAt" | "status"> & { status?: AdminTransferStatus },
  ) => void;
  /** Returns false when the source no longer holds enough units to dispatch. */
  updateTransferStatus: (id: string, status: AdminTransferStatus) => boolean;

  orders: AdminOrder[];
  updateOrderStatus: (id: string, status: AdminOrderStatus, reason?: string) => void;
  assignOrder: (id: string, staffName: string) => void;

  customers: AdminCustomer[];
  addCustomer: (c: Omit<AdminCustomer, "id" | "ordersCount" | "totalSpent" | "joinedAt" | "lastOrderAt">) => void;
  updateCustomer: (id: string, patch: Partial<AdminCustomer>) => void;
  linkGuestCustomer: (id: string) => void;

  insuranceClaims: AdminInsuranceClaim[];
  updateInsuranceStatus: (id: string, status: AdminInsuranceStatus, notes?: string) => void;

  posBatches: AdminPosBatch[];
  posFailedRecords: AdminPosFailedRecord[];
  triggerPosSync: (branchId?: string) => void;
  resolvePosFailedRecord: (id: string) => void;

  offersCoupons: AdminOfferCoupon[];
  addOfferCoupon: (o: Omit<AdminOfferCoupon, "id" | "usageCount">) => void;
  toggleOfferStatus: (id: string) => void;

  notifications: AdminNotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  auditLog: AdminAuditEntry[];
  appendAudit: (entry: AuditEntryInput) => void;

  moduleState: Record<string, unknown>;
  setModuleState: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
}

const AdminContext = React.createContext<AdminContextValue | null>(null);

export function AdminProvider({
  staff,
  children,
}: {
  staff: AdminStaffIdentity;
  children: React.ReactNode;
}) {
  const idCounter = React.useRef(100);
  const nextId = (prefix: string) => `${prefix}-${idCounter.current++}`;

  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [selectedBranchId, setSelectedBranchId] = React.useState("all");
  const [globalSearch, setGlobalSearch] = React.useState("");
  const [lastRefreshedAt, setLastRefreshedAt] = React.useState("2026-12-27 16:45");

  const [branches, setBranches] = React.useState<AdminBranch[]>(ADMIN_SEED_BRANCHES);
  const [users, setUsers] = React.useState<AdminUser[]>(ADMIN_SEED_USERS);
  const [roles, setRoles] = React.useState<AdminRoleDefinition[]>(ADMIN_SEED_ROLES);
  const [products, setProducts] = React.useState<AdminProduct[]>(ADMIN_SEED_PRODUCTS);
  const [categories, setCategories] = React.useState<AdminCategoryItem[]>(ADMIN_SEED_CATEGORIES);
  const [brands, setBrands] = React.useState<AdminBrandItem[]>(ADMIN_SEED_BRANDS);
  const [importJobs, setImportJobs] = React.useState<AdminImportJob[]>(ADMIN_SEED_IMPORT_JOBS);
  const [inventory, setInventory] = React.useState<AdminInventoryRecord[]>(ADMIN_SEED_INVENTORY);
  const [transfers, setTransfers] = React.useState<AdminStockTransfer[]>(ADMIN_SEED_TRANSFERS);
  const [orders, setOrders] = React.useState<AdminOrder[]>(ADMIN_SEED_ORDERS);
  const [customers, setCustomers] = React.useState<AdminCustomer[]>(ADMIN_SEED_CUSTOMERS);
  const [insuranceClaims, setInsuranceClaims] = React.useState<AdminInsuranceClaim[]>(
    ADMIN_SEED_INSURANCE_CLAIMS
  );
  const [posBatches, setPosBatches] = React.useState<AdminPosBatch[]>(ADMIN_SEED_POS_BATCHES);
  const [posFailedRecords, setPosFailedRecords] = React.useState<AdminPosFailedRecord[]>(
    ADMIN_SEED_POS_FAILED
  );
  const [offersCoupons, setOffersCoupons] = React.useState<AdminOfferCoupon[]>(
    ADMIN_SEED_OFFERS_COUPONS
  );
  const [allNotifications, setNotifications] = React.useState<AdminNotificationItem[]>(
    ADMIN_SEED_NOTIFICATIONS
  );
  const [auditLog, setAuditLog] = React.useState<AdminAuditEntry[]>(ADMIN_SEED_AUDIT_LOG);
  const [moduleState, setModuleState] = React.useState<Record<string, unknown>>({});

  const appendAudit = React.useCallback(
    (entry: AuditEntryInput) => {
      setAuditLog((prev) => [
        { ...entry, actor: staff.name, id: nextId("aud"), timestamp: "الآن" },
        ...prev,
      ]);
    },
    [staff.name]
  );

  const refreshData = React.useCallback(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    setLastRefreshedAt(`2026-12-27 ${hh}:${mm}`);
  }, []);

  const addBranch = React.useCallback(
    (b: Omit<AdminBranch, "id">) => {
      setBranches((prev) => [...prev, { ...b, id: nextId("br") }]);
      appendAudit({
        module: "الفروع",
        action: `إضافة فرع جديد: ${b.name}`,
        target: b.code,
        branch: b.name,
        severity: "success",
      });
    },
    [appendAudit]
  );

  const updateBranch = React.useCallback(
    (id: string, patch: Partial<AdminBranch>) => {
      setBranches((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...patch } : b))
      );
      appendAudit({
        module: "الفروع",
        action: "تعديل بيانات فرع",
        target: patch.code ?? id,
        branch: patch.name ?? "السويس",
        severity: "info",
      });
    },
    [appendAudit]
  );

  const addUser = React.useCallback(
    (u: Omit<AdminUser, "id" | "lastLogin" | "createdAt">) => {
      setUsers((prev) => [
        {
          ...u,
          id: nextId("usr"),
          lastLogin: "لم يسجل بعد",
          createdAt: "2026-12-27",
        },
        ...prev,
      ]);
      appendAudit({
        module: "المستخدمون",
        action: `إضافة مستخدم جديد: ${u.name}`,
        target: u.email,
        branch: u.branches[0] ?? "جميع الفروع",
        severity: "success",
      });
    },
    [appendAudit]
  );

  const updateUser = React.useCallback(
    (id: string, patch: Partial<AdminUser>) => {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));
      appendAudit({
        module: "المستخدمون",
        action: "تعديل بيانات مستخدم",
        target: patch.email ?? id,
        branch: patch.branches?.[0] ?? "جميع الفروع",
        severity: "info",
      });
    },
    [appendAudit]
  );

  const toggleUserStatus = React.useCallback(
    (id: string, status: AdminUserStatus) => {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));
      appendAudit({
        module: "المستخدمون",
        action: `تغيير حالة الحساب إلى ${status}`,
        target: id,
        branch: "جميع الفروع",
        severity: status === "active" ? "success" : "warning",
      });
    },
    [appendAudit]
  );

  const toggleRolePermission = React.useCallback(
    (roleId: AdminUserRole, permKey: string) => {
      setRoles((prev) =>
        prev.map((r) =>
          r.id === roleId
            ? {
                ...r,
                permissions: {
                  ...r.permissions,
                  [permKey]: !r.permissions[permKey],
                },
              }
            : r
        )
      );
      appendAudit({
        module: "المستخدمون",
        action: `تعديل صلاحية ${permKey}`,
        target: roleId,
        branch: "جميع الفروع",
        severity: "warning",
      });
    },
    [appendAudit]
  );

  const addProduct = React.useCallback(
    (p: Omit<AdminProduct, "id" | "updatedAt">) => {
      setProducts((prev) => [
        { ...p, id: nextId("ap"), updatedAt: "2026-12-27 16:45" },
        ...prev,
      ]);
      appendAudit({
        module: "المنتجات",
        action: `إضافة منتج جديد: ${p.name}`,
        target: p.sku,
        branch: "الكتالوج المركزي",
        severity: "success",
      });
    },
    [appendAudit]
  );

  const updateProduct = React.useCallback(
    (id: string, patch: Partial<AdminProduct>) => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, ...patch, updatedAt: "2026-12-27 16:45" } : p
        )
      );
      appendAudit({
        module: "المنتجات",
        action: "تعديل بيانات منتج",
        target: patch.sku ?? id,
        branch: "الكتالوج المركزي",
        severity: "info",
      });
    },
    [appendAudit]
  );

  const addCategory = React.useCallback(
    (c: Omit<AdminCategoryItem, "id">) => {
      setCategories((prev) => [...prev, { ...c, id: nextId("ac") }]);
      appendAudit({ module: "المنتجات", action: "إضافة تصنيف", target: c.name, branch: "الكتالوج المركزي", severity: "success" });
    },
    [appendAudit]
  );

  const addBrand = React.useCallback(
    (b: Omit<AdminBrandItem, "id">) => {
      setBrands((prev) => [...prev, { ...b, id: nextId("ab") }]);
      appendAudit({ module: "المنتجات", action: "إضافة علامة تجارية", target: b.name, branch: "الكتالوج المركزي", severity: "success" });
    },
    [appendAudit]
  );

  // Products keep the category and brand by name, so a rename follows through.
  const updateCategory = React.useCallback(
    (id: string, patch: Partial<AdminCategoryItem>) => {
      const previous = categories.find((c) => c.id === id);
      if (!previous) return;
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
      if (patch.name && patch.name !== previous.name) {
        setProducts((prev) =>
          prev.map((p) => (p.category === previous.name ? { ...p, category: patch.name! } : p))
        );
      }
      appendAudit({ module: "المنتجات", action: "تعديل تصنيف", target: patch.name ?? previous.name, branch: "الكتالوج المركزي", severity: "info" });
    },
    [appendAudit, categories]
  );

  const updateBrand = React.useCallback(
    (id: string, patch: Partial<AdminBrandItem>) => {
      const previous = brands.find((b) => b.id === id);
      if (!previous) return;
      setBrands((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
      if (patch.name && patch.name !== previous.name) {
        setProducts((prev) =>
          prev.map((p) => (p.brand === previous.name ? { ...p, brand: patch.name! } : p))
        );
      }
      appendAudit({ module: "المنتجات", action: "تعديل علامة تجارية", target: patch.name ?? previous.name, branch: "الكتالوج المركزي", severity: "info" });
    },
    [appendAudit, brands]
  );

  const addImportJob = React.useCallback(
    (j: Omit<AdminImportJob, "id" | "createdAt">) => {
      setImportJobs((prev) => [
        { ...j, id: nextId("imp"), createdAt: "2026-12-27 16:45" },
        ...prev,
      ]);
      appendAudit({
        module: "المنتجات",
        action: `استيراد ملف منتجات (${j.importedRows}/${j.totalRows})`,
        target: j.fileName,
        branch: "الكتالوج المركزي",
        severity: "info",
      });
    },
    [appendAudit]
  );

  const adjustStock = React.useCallback(
    (recordId: string, delta: number, reason: string) => {
      setInventory((prev) =>
        prev.map((rec) =>
          rec.id === recordId ? withStock(rec, rec.physicalQty + delta) : rec
        )
      );
      appendAudit({
        module: "المخزون",
        action: `تسوية مخزون (${delta >= 0 ? "+" : ""}${delta}) — ${reason}`,
        target: recordId,
        branch: "السويس",
        severity: "warning",
      });
    },
    [appendAudit]
  );

  const createTransfer = React.useCallback(
    (t: Omit<AdminStockTransfer, "id" | "reference" | "createdAt" | "status"> & { status?: AdminTransferStatus }) => {
      const ref = `TRF-2026-0${413 + idCounter.current}`;
      setTransfers((prev) => [
        {
          ...t,
          id: nextId("tr"),
          reference: ref,
          createdAt: "2026-12-27 16:45",
          status: t.status ?? "pending_approval",
        },
        ...prev,
      ]);
      appendAudit({
        module: "المخزون",
        action: `إنشاء تحويل مخزون من ${t.fromLocation} إلى ${t.toLocation}`,
        target: ref,
        branch: t.toLocation,
        severity: "info",
      });
    },
    [appendAudit]
  );

  const updateTransferStatus = React.useCallback(
    (id: string, status: AdminTransferStatus) => {
      const transfer = transfers.find((t) => t.id === id);
      if (!transfer) return false;
      const lines =
        transfer.lines ??
        (transfer.inventoryId
          ? [{ inventoryId: transfer.inventoryId, units: transfer.totalUnits }]
          : []);
      const moves = lines.flatMap((line) => {
        const source = inventory.find((r) => r.id === line.inventoryId);
        return source ? [{ source, units: line.units }] : [];
      });
      if (status === "in_transit") {
        if (moves.some(({ source, units }) => source.availableQty < units)) return false;
        setInventory((prev) =>
          prev.map((r) => {
            const move = moves.find(({ source }) => source.id === r.id);
            return move ? withStock(r, r.physicalQty - move.units) : r;
          })
        );
      }
      if (status === "received") {
        const destination = branches.find((b) => b.id === transfer.toLocationId);
        const newIds = moves.map(() => nextId("inv"));
        setInventory((prev) =>
          moves.reduce((rows, { source, units }, index) => {
            const target = rows.find(
              (r) => r.productId === source.productId && r.locationId === transfer.toLocationId
            );
            if (target) {
              return rows.map((r) => (r.id === target.id ? withStock(r, r.physicalQty + units) : r));
            }
            if (!destination) return rows;
            const created: AdminInventoryRecord = {
              ...source,
              id: newIds[index],
              locationId: destination.id,
              locationName: destination.name,
              isWarehouse: destination.type === "warehouse",
              reservedQty: 0,
              inTransferQty: 0,
            };
            return [...rows, withStock(created, units)];
          }, prev)
        );
      }
      setTransfers((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
      appendAudit({
        module: "المخزون",
        action: `تحديث حالة التحويل إلى ${status}`,
        target: transfer.reference,
        branch: transfer.toLocation,
        severity: "info",
      });
      return true;
    },
    [transfers, inventory, branches, appendAudit]
  );

  const updateOrderStatus = React.useCallback(
    (id: string, status: AdminOrderStatus, reason?: string) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status, statusReason: reason } : o))
      );
      appendAudit({
        module: "الطلبات",
        action: `تحديث حالة الطلب إلى ${status}${reason ? ` — ${reason}` : ""}`,
        target: id,
        branch: "السويس",
        severity: status === "cancelled" ? "destructive" : "success",
      });
    },
    [appendAudit]
  );

  const assignOrder = React.useCallback(
    (id: string, staffName: string) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, assignedTo: staffName } : o))
      );
      appendAudit({ module: "الطلبات", action: `إسناد الطلب إلى ${staffName}`, target: id, branch: "السويس", severity: "info" });
    },
    [appendAudit]
  );

  const addCustomer = React.useCallback(
    (
      c: Omit<
        AdminCustomer,
        "id" | "ordersCount" | "totalSpent" | "joinedAt" | "lastOrderAt"
      >
    ) => {
      setCustomers((prev) => [
        {
          ...c,
          id: nextId("cust"),
          ordersCount: 0,
          totalSpent: 0,
          joinedAt: "2026-12-27",
          lastOrderAt: "—",
        },
        ...prev,
      ]);
      appendAudit({ module: "العملاء", action: "إضافة عميل", target: c.name, branch: c.district, severity: "success" });
    },
    [appendAudit]
  );

  const updateCustomer = React.useCallback(
    (id: string, patch: Partial<AdminCustomer>) => {
      setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
      appendAudit({ module: "العملاء", action: "تعديل بيانات عميل", target: patch.name ?? id, branch: patch.district ?? "السويس", severity: "info" });
    },
    [appendAudit]
  );

  const linkGuestCustomer = React.useCallback((id: string) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, type: "registered" } : c))
    );
  }, []);

  const updateInsuranceStatus = React.useCallback(
    (id: string, status: AdminInsuranceStatus, notes?: string) => {
      setInsuranceClaims((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, status, notes: notes ?? c.notes } : c
        )
      );
      appendAudit({
        module: "التأمين",
        action: `تحديث مراجعة طلب التأمين إلى ${status}`,
        target: id,
        branch: "السويس",
        severity: status === "approved" ? "success" : "warning",
      });
    },
    [appendAudit]
  );

  const triggerPosSync = React.useCallback(
    (branchId?: string) => {
      const targetBranch =
        branches.find((b) => b.id === branchId) ?? branches[1];
      const batchCode = `BATCH-2026-0${915 + idCounter.current}`;
      setPosBatches((prev) => [
        {
          id: nextId("pb"),
          batchCode,
          branchCode: targetBranch.code,
          branchName: targetBranch.name,
          method: "auto_sync",
          posSystem: targetBranch.posSystem,
          timestamp: "2026-12-27 16:45",
          receivedCount: 142,
          successCount: 142,
          failedCount: 0,
          status: "completed",
        },
        ...prev,
      ]);
      appendAudit({
        module: "POS",
        action: `تشغيل مزامنة يدوية لفرع ${targetBranch.name}`,
        target: batchCode,
        branch: targetBranch.name,
        severity: "success",
      });
    },
    [branches, appendAudit]
  );

  const resolvePosFailedRecord = React.useCallback((id: string) => {
    setPosFailedRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, resolved: true } : r))
    );
  }, []);

  const addOfferCoupon = React.useCallback(
    (o: Omit<AdminOfferCoupon, "id" | "usageCount">) => {
      setOffersCoupons((prev) => [
        { ...o, id: nextId("oc"), usageCount: 0 },
        ...prev,
      ]);
      appendAudit({ module: "العروض", action: "إنشاء كوبون", target: o.code, branch: "جميع الفروع", severity: "success" });
    },
    [appendAudit]
  );

  const toggleOfferStatus = React.useCallback(
    (id: string) => {
      setOffersCoupons((prev) =>
        prev.map((o) =>
          o.id === id
            ? { ...o, status: o.status === "active" ? "expired" : "active" }
            : o
        )
      );
      appendAudit({ module: "العروض", action: "تغيير حالة كوبون", target: id, branch: "جميع الفروع", severity: "info" });
    },
    [appendAudit]
  );

  const markNotificationRead = React.useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = React.useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const notifications = React.useMemo(
    () => allNotifications.filter((n) => canAccessPath(staff.role, n.href)),
    [allNotifications, staff.role]
  );

  const unreadCount = React.useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value = React.useMemo<AdminContextValue>(
    () => ({
      staff,
      sidebarCollapsed,
      setSidebarCollapsed,
      selectedBranchId,
      setSelectedBranchId,
      globalSearch,
      setGlobalSearch,
      lastRefreshedAt,
      refreshData,
      branches,
      addBranch,
      updateBranch,
      users,
      roles,
      addUser,
      updateUser,
      toggleUserStatus,
      toggleRolePermission,
      products,
      categories,
      brands,
      importJobs,
      addProduct,
      updateProduct,
      addCategory,
      addBrand,
      updateCategory,
      updateBrand,
      addImportJob,
      inventory,
      transfers,
      adjustStock,
      createTransfer,
      updateTransferStatus,
      orders,
      updateOrderStatus,
      assignOrder,
      customers,
      addCustomer,
      updateCustomer,
      linkGuestCustomer,
      insuranceClaims,
      updateInsuranceStatus,
      posBatches,
      posFailedRecords,
      triggerPosSync,
      resolvePosFailedRecord,
      offersCoupons,
      addOfferCoupon,
      toggleOfferStatus,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      auditLog,
      appendAudit,
      moduleState,
      setModuleState,
    }),
    [
      staff,
      sidebarCollapsed,
      selectedBranchId,
      globalSearch,
      lastRefreshedAt,
      refreshData,
      branches,
      addBranch,
      updateBranch,
      users,
      roles,
      addUser,
      updateUser,
      toggleUserStatus,
      toggleRolePermission,
      products,
      categories,
      brands,
      importJobs,
      addProduct,
      updateProduct,
      addCategory,
      addBrand,
      updateCategory,
      updateBrand,
      addImportJob,
      inventory,
      transfers,
      adjustStock,
      createTransfer,
      updateTransferStatus,
      orders,
      updateOrderStatus,
      assignOrder,
      customers,
      addCustomer,
      updateCustomer,
      linkGuestCustomer,
      insuranceClaims,
      updateInsuranceStatus,
      posBatches,
      posFailedRecords,
      triggerPosSync,
      resolvePosFailedRecord,
      offersCoupons,
      addOfferCoupon,
      toggleOfferStatus,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      auditLog,
      appendAudit,
      moduleState,
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = React.useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}

/**
 * `useState` for data a module owns (banners, rules, settings…). It lives in the
 * provider, so what was saved survives moving between dashboard modules.
 */
export function useAdminState<T>(
  key: string,
  initial: T | (() => T)
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const { moduleState, setModuleState } = useAdmin();
  const [fallback] = React.useState<T>(initial);
  const value = (key in moduleState ? moduleState[key] : fallback) as T;
  const setValue = React.useCallback(
    (next: React.SetStateAction<T>) =>
      setModuleState((prev) => {
        const current = (key in prev ? prev[key] : fallback) as T;
        const resolved =
          typeof next === "function" ? (next as (value: T) => T)(current) : next;
        return { ...prev, [key]: resolved };
      }),
    [key, fallback, setModuleState]
  );
  return [value, setValue];
}
