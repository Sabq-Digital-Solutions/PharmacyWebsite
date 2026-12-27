export type Locale = "ar" | "en";

export interface LocalizedText {
  ar: string;
  en: string;
}

export type ProductFulfillmentType =
  | "standard"
  | "prescription_required"
  | "pharmacy_review";

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  description?: LocalizedText;
  iconName: string;
  productCount: number;
  imageUrl?: string;
}

export interface Brand {
  id: string;
  slug: string;
  name: LocalizedText;
  logoText: string;
  initials: string;
  specialty: LocalizedText;
  letter: string;
  country?: string;
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  activeIngredient?: LocalizedText;
  usageInstructions?: LocalizedText;
  brandId: string;
  brandName: LocalizedText;
  categoryId: string;
  productType: "medicine" | "care";
  price: number;
  originalPrice?: number;
  currency: "EGP";
  inStock: boolean;
  stockQuantity: number;
  fulfillmentType: ProductFulfillmentType;
  badgeLabel?: LocalizedText;
  ctaLabel: LocalizedText;
  dosageForm?: LocalizedText;
  imageUrl?: string;
  gallery?: string[];
  isFeatured: boolean;
  isOffer?: boolean;
  offerSlug?: string;
}

export interface Offer {
  id: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  categoryId: string;
  discountBadge: LocalizedText;
  validUntil: string;
  isExpired: boolean;
  productIds: string[];
}

export interface InsurancePartner {
  id: string;
  slug: string;
  name: LocalizedText;
  subtitle?: LocalizedText;
  type: "insurance" | "corporate";
  logoUrl: string;
}

export interface CustomerReview {
  id: string;
  customerName: LocalizedText;
  initials: string;
  district: LocalizedText;
  rating: number;
  tag: LocalizedText;
  comment: LocalizedText;
}

export interface Branch {
  id: string;
  name: LocalizedText;
  district: LocalizedText;
  address: LocalizedText;
  phone: string;
  workingHours: LocalizedText;
  isOpen24Hours: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
  prescriptionUploaded?: boolean;
  prescriptionFileName?: string;
  pharmacistNotes?: string;
}

export type OrderStatus =
  | "pending_review"
  | "approved"
  | "processing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "rejected";

export interface OrderItem {
  productId: string;
  name: LocalizedText;
  quantity: number;
  price: number;
  imageUrl?: string;
  prescriptionFileName?: string;
  pharmacistNotes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  total: number;
  deliveryFee: number;
  currency: "EGP";
  itemsCount: number;
  deliveryDistrict: LocalizedText;
  addressLine: string;
  phone: string;
  customerName?: string;
  email?: string;
  deliveryNotes?: string;
  paymentMethod: "cash_on_delivery" | "card" | "insurance";
  requiresPrescription: boolean;
  items: OrderItem[];
  rejectionReason?: LocalizedText;
}

export interface SavedAddress {
  id: string;
  label: LocalizedText;
  district: LocalizedText;
  street: string;
  building: string;
  floor?: string;
  apartment?: string;
  phone: string;
  isDefault: boolean;
}

export type ReminderChannel = "account" | "sms";

export interface MedicationReminder {
  id: string;
  medicineName: LocalizedText;
  dosage: LocalizedText;
  time: string;
  frequency: LocalizedText;
  enabled: boolean;
  channels?: ReminderChannel[];
}

export interface AppNotification {
  id: string;
  title: LocalizedText;
  body: LocalizedText;
  createdAt: string;
  type: "order" | "prescription" | "insurance" | "offer" | "reminder";
  read: boolean;
  href?: string;
}

export interface FaqItem {
  id: string;
  category: "orders" | "delivery" | "prescription" | "insurance" | "returns";
  question: LocalizedText;
  answer: LocalizedText;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "pharmacist" | "admin";
}
