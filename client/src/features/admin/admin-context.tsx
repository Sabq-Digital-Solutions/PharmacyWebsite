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
  addImportJob: (j: Omit<AdminImportJob, "id" | "createdAt">) => void;

  inventory: AdminInventoryRecord[];
  transfers: AdminStockTransfer[];
  adjustStock: (recordId: string, delta: number, reason: string) => void;
  createTransfer: (t: Omit<AdminStockTransfer, "id" | "reference" | "createdAt" | "status">) => void;
  updateTransferStatus: (id: string, status: AdminTransferStatus) => void;

  orders: AdminOrder[];
  updateOrderStatus: (id: string, status: AdminOrderStatus) => void;
  assignOrder: (id: string, staffName: string) => void;

  customers: AdminCustomer[];
  addCustomer: (c: Omit<AdminCustomer, "id" | "ordersCount" | "totalSpent" | "joinedAt" | "lastOrderAt">) => void;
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
    },
    []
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

  const updateUser = React.useCallback((id: string, patch: Partial<AdminUser>) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));
  }, []);

  const toggleUserStatus = React.useCallback(
    (id: string, status: AdminUserStatus) => {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));
    },
    []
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
    },
    []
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
    },
    []
  );

  const addCategory = React.useCallback((c: Omit<AdminCategoryItem, "id">) => {
    setCategories((prev) => [...prev, { ...c, id: nextId("ac") }]);
  }, []);

  const addBrand = React.useCallback((b: Omit<AdminBrandItem, "id">) => {
    setBrands((prev) => [...prev, { ...b, id: nextId("ab") }]);
  }, []);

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
        prev.map((rec) => {
          if (rec.id !== recordId) return rec;
          const nextPhysical = Math.max(0, rec.physicalQty + delta);
          const nextAvailable = Math.max(0, nextPhysical - rec.reservedQty);
          const nextStatus =
            nextAvailable === 0
              ? "out_of_stock"
              : nextAvailable < rec.minThreshold
                ? "low_stock"
                : "in_stock";
          return {
            ...rec,
            physicalQty: nextPhysical,
            availableQty: nextAvailable,
            status: nextStatus,
            lastMovement: "2026-12-27 16:45",
          };
        })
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
    (t: Omit<AdminStockTransfer, "id" | "reference" | "createdAt" | "status">) => {
      const ref = `TRF-2026-0${413 + idCounter.current}`;
      setTransfers((prev) => [
        {
          ...t,
          id: nextId("tr"),
          reference: ref,
          createdAt: "2026-12-27 16:45",
          status: "pending_approval",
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
      setTransfers((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );
    },
    []
  );

  const updateOrderStatus = React.useCallback(
    (id: string, status: AdminOrderStatus) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status } : o))
      );
      appendAudit({
        module: "الطلبات",
        action: `تحديث حالة الطلب إلى ${status}`,
        target: id,
        branch: "السويس",
        severity: status === "cancelled" ? "destructive" : "success",
      });
    },
    [appendAudit]
  );

  const assignOrder = React.useCallback((id: string, staffName: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, assignedTo: staffName } : o))
    );
  }, []);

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
    },
    []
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
    },
    []
  );

  const toggleOfferStatus = React.useCallback((id: string) => {
    setOffersCoupons((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status: o.status === "active" ? "expired" : "active" }
          : o
      )
    );
  }, []);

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
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = React.useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}
