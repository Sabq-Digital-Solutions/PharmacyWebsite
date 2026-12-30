import type { LocalizedText } from "@/types/domain";

export type AdminUserRole =
  | "owner"
  | "manager"
  | "pharmacist"
  | "inventory_staff"
  | "customer_service";

export type AdminUserStatus = "active" | "pending_invite" | "inactive" | "suspended";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  role: AdminUserRole;
  branches: string[];
  status: AdminUserStatus;
  lastLogin: string;
  createdAt: string;
}

export interface AdminRoleDefinition {
  id: AdminUserRole;
  name: LocalizedText;
  labelEn: string;
  description: LocalizedText;
  usersCount: number;
  permissions: Record<string, boolean>;
}

export type AdminProductDispensing = "otc" | "rx_required" | "pharmacist_review";
export type AdminProductStatus = "active" | "inactive" | "needs_review";

export interface AdminProduct {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  activeIngredient: string;
  brand: string;
  category: string;
  costPrice: number;
  salePrice: number;
  dispensing: AdminProductDispensing;
  status: AdminProductStatus;
  imageUrl: string;
  stockByBranch: Record<string, number>;
  updatedAt: string;
  nameEn?: string;
  description?: string;
  subCategory?: string;
  comparePrice?: number;
  trackBatches?: boolean;
  minThreshold?: number;
}

export interface AdminCategoryItem {
  id: string;
  name: string;
  nameEn?: string;
  parentId?: string;
  sortOrder?: number;
  slug: string;
  productsCount: number;
  status: "active" | "inactive";
}

export interface AdminBrandItem {
  id: string;
  name: string;
  nameEn?: string;
  country: string;
  productsCount: number;
  status: "active" | "inactive";
}

export interface AdminImportJob {
  id: string;
  fileName: string;
  uploadedBy: string;
  createdAt: string;
  totalRows: number;
  importedRows: number;
  skippedRows: number;
  status: "completed" | "partial" | "failed";
}

export type AdminStockStatus = "in_stock" | "low_stock" | "out_of_stock" | "in_transfer";

export interface AdminInventoryRecord {
  id: string;
  productId: string;
  productName: string;
  barcode: string;
  category: string;
  locationId: string;
  locationName: string;
  isWarehouse?: boolean;
  physicalQty: number;
  reservedQty: number;
  availableQty: number;
  inTransferQty: number;
  minThreshold: number;
  batchNumber: string;
  expiryDate: string;
  status: AdminStockStatus;
  lastMovement: string;
}

export type AdminTransferStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "in_transit"
  | "received"
  | "rejected";

export interface AdminTransferLine {
  inventoryId: string;
  productName: string;
  units: number;
  unit: string;
  notes: string;
}

export interface AdminStockTransfer {
  /** Present on transfers created from the form; older records use inventoryId + totalUnits. */
  lines?: AdminTransferLine[];
  transferType?: string;
  externalRef?: string;
  scheduledOn?: string;
  id: string;
  reference: string;
  fromLocation: string;
  toLocation: string;
  productName?: string;
  itemsCount: number;
  totalUnits: number;
  requestedBy: string;
  createdAt: string;
  status: AdminTransferStatus;
  /** Source stock record and destination location; needed to move balances. */
  inventoryId?: string;
  toLocationId?: string;
  notes?: string;
}

export type AdminOrderStatus =
  | "new"
  | "pending_pharmacist"
  | "pending_insurance"
  | "allocating"
  | "consolidating"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "returned";

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerType: "registered" | "guest";
  branchId: string;
  branchName: string;
  itemsCount: number;
  total: number;
  paymentMethod: "cod" | "visa";
  status: AdminOrderStatus;
  requiresRx: boolean;
  requiresInsurance: boolean;
  assignedTo: string;
  createdAt: string;
  district: string;
  consolidationBranches?: string[];
  /** Why the order was rejected or cancelled. */
  statusReason?: string;
}

export interface AdminCustomerAddress {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  district: string;
  street: string;
  building: string;
  floor: string;
  instructions: string;
  isDefault: boolean;
}

export interface AdminCustomer {
  addresses?: AdminCustomerAddress[];
  notes?: string;
  id: string;
  name: string;
  phone: string;
  email: string;
  district: string;
  type: "registered" | "guest";
  ordersCount: number;
  totalSpent: number;
  hasInsurance: boolean;
  insuranceProvider?: string;
  status: "active" | "inactive";
  joinedAt: string;
  lastOrderAt: string;
}

export type AdminInsuranceStatus =
  | "pending_review"
  | "under_review"
  | "needs_info"
  | "approved"
  | "rejected";

export interface AdminInsuranceClaim {
  id: string;
  reference: string;
  customerName: string;
  customerPhone: string;
  provider: string;
  cardNumber: string;
  linkedOrderNumber: string;
  branchName: string;
  status: AdminInsuranceStatus;
  documentsCount: number;
  submittedAt: string;
  notes?: string;
}

export type AdminPosStatus =
  | "connected"
  | "configuring"
  | "manual_only"
  | "sync_failed"
  | "unconfigured";

export interface AdminBranch {
  id: string;
  description?: string;
  district?: string;
  mapsUrl?: string;
  altPhone?: string;
  email?: string;
  openTime?: string;
  closeTime?: string;
  workingDays?: string;
  minStockPolicy?: string;
  alerts?: string[];
  notes?: string;
  draft?: boolean;
  code: string;
  name: string;
  type: "warehouse" | "branch";
  address: string;
  phone: string;
  manager: string;
  status: "active" | "suspended" | "inactive";
  posStatus: AdminPosStatus;
  posSystem: string;
  lastSyncAt: string;
  webSales: number;
  posSales: number;
  posTransactions: number;
  webOrders: number;
  growthPct: number;
  failedRecords: number;
}

export interface AdminPosBatch {
  id: string;
  batchCode: string;
  branchCode: string;
  branchName: string;
  method: "auto_sync" | "manual_excel" | "unconfigured";
  posSystem: string;
  timestamp: string;
  receivedCount: number;
  successCount: number;
  failedCount: number;
  status: "completed" | "partial" | "failed" | "pending_setup";
}

export interface AdminPosFailedRecord {
  id: string;
  batchCode: string;
  branchName: string;
  receiptNo: string;
  barcode: string;
  productLabel: string;
  amount: number;
  reason: string;
  timestamp: string;
  resolved: boolean;
}

export interface AdminAuditEntry {
  id: string;
  actor: string;
  module: string;
  action: string;
  target: string;
  branch: string;
  timestamp: string;
  severity: "info" | "success" | "warning" | "destructive";
}

export interface AdminOfferCoupon {
  id: string;
  code: string;
  title: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrder: number;
  usageCount: number;
  usageLimit: number;
  validUntil: string;
  status: "active" | "scheduled" | "expired";
}

export interface AdminNotificationItem {
  id: string;
  title: string;
  body: string;
  category: "pharmacist" | "insurance" | "pos" | "inventory" | "order";
  branch: string;
  timeAgo: string;
  read: boolean;
  href: string;
}

export type SessionRole = AdminUserRole | "customer";

export type AdminPermissionKey =
  | "overview"
  | "users"
  | "products"
  | "inventory"
  | "orders"
  | "pharmacist_review"
  | "insurance_review"
  | "branches"
  | "pos"
  | "reports";

export type AdminModuleId =
  | "overview"
  | "users"
  | "products"
  | "inventory"
  | "orders"
  | "branches"
  | "pos"
  | "customers"
  | "reports"
  | "offers"
  | "content"
  | "notifications"
  | "settings";

export interface AdminStaffIdentity {
  name: string;
  role: AdminUserRole;
}

export interface AdminStaffAccount extends AdminStaffIdentity {
  id: string;
  email: string;
  branch: LocalizedText;
}
