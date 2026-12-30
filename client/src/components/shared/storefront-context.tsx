"use client";

import * as React from "react";
import {
  SEED_ADDRESSES,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REMINDERS,
} from "@/data/seed";
import type {
  AppNotification,
  CartItem,
  MedicationReminder,
  Order,
  SavedAddress,
} from "@/types/domain";

interface StorefrontContextValue {
  cartItems: CartItem[];
  cartCount: number;
  wishlistIds: string[];
  orders: Order[];
  addresses: SavedAddress[];
  reminders: MedicationReminder[];
  notifications: AppNotification[];
  unreadNotificationsCount: number;
  addToCart: (productId?: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  annotateCartItem: (productId: string, patch: CartItemAnnotation) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => boolean;
  placeOrder: (order: Omit<Order, "id" | "orderNumber" | "createdAt">) => Order;
  addAddress: (address: Omit<SavedAddress, "id">) => void;
  updateAddress: (id: string, address: Omit<SavedAddress, "id">) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  toggleReminder: (id: string) => void;
  addReminder: (reminder: Omit<MedicationReminder, "id">) => void;
  updateReminder: (id: string, reminder: Omit<MedicationReminder, "id">) => void;
  deleteReminder: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  /** Records a submitted service request so the customer can find its reference. */
  addServiceRequest: (request: ServiceRequestNotice) => void;
}

interface ServiceRequestNotice {
  type: "prescription" | "insurance";
  reference: string;
  detail: { ar: string; en: string };
}

/** Cart lines never exceed the units in stock. */
function clampToStock(productId: string, quantity: number) {
  const product = SEED_PRODUCTS.find((p) => p.id === productId);
  return product ? Math.min(quantity, product.stockQuantity) : quantity;
}

type CartItemAnnotation = Pick<
  CartItem,
  "prescriptionUploaded" | "prescriptionFileName" | "pharmacistNotes"
>;

const StorefrontContext = React.createContext<StorefrontContextValue | null>(
  null
);

export function StorefrontProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cartItems, setCartItems] = React.useState<CartItem[]>([
    { productId: "prod-amoun-painkiller", quantity: 1 },
    { productId: "prod-eva-vit-d3", quantity: 1 },
  ]);
  const [wishlistIds, setWishlistIds] = React.useState<string[]>([
    "prod-lrp-cleanser",
    "prod-mustela-lotion",
  ]);
  const [orders, setOrders] = React.useState<Order[]>(SEED_ORDERS);
  const [addresses, setAddresses] =
    React.useState<SavedAddress[]>(SEED_ADDRESSES);
  const [reminders, setReminders] =
    React.useState<MedicationReminder[]>(SEED_REMINDERS);
  const [notifications, setNotifications] =
    React.useState<AppNotification[]>(SEED_NOTIFICATIONS);

  const cartCount = React.useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const unreadNotificationsCount = React.useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const addToCart = React.useCallback(
    (productId = "prod-amoun-painkiller", quantity = 1) => {
      setCartItems((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        const next = clampToStock(productId, (existing?.quantity ?? 0) + quantity);
        if (next <= 0) return prev;
        if (existing) {
          return prev.map((i) =>
            i.productId === productId ? { ...i, quantity: next } : i
          );
        }
        return [...prev, { productId, quantity: next }];
      });
    },
    []
  );

  const updateCartQuantity = React.useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        setCartItems((prev) => prev.filter((i) => i.productId !== productId));
        return;
      }
      setCartItems((prev) =>
        prev.map((i) =>
          i.productId === productId
            ? { ...i, quantity: clampToStock(productId, quantity) }
            : i
        )
      );
    },
    []
  );

  const removeFromCart = React.useCallback((productId: string) => {
    setCartItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const annotateCartItem = React.useCallback(
    (productId: string, patch: CartItemAnnotation) => {
      setCartItems((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, ...patch } : i))
      );
    },
    []
  );

  const clearCart = React.useCallback(() => {
    setCartItems([]);
  }, []);

  const toggleWishlist = React.useCallback((productId: string) => {
    let added = false;
    setWishlistIds((prev) => {
      if (prev.includes(productId)) {
        added = false;
        return prev.filter((id) => id !== productId);
      }
      added = true;
      return [...prev, productId];
    });
    return added;
  }, []);

  const placeOrder = React.useCallback(
    (input: Omit<Order, "id" | "orderNumber" | "createdAt">): Order => {
      const orderNumber = `ALM-2026-${String(orders.length + 1042)}`;
      const newOrder: Order = {
        ...input,
        id: `ord-${Date.now()}`,
        orderNumber,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setOrders((prev) => [newOrder, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: {
            ar: `تم استلام طلبك #${orderNumber}`,
            en: `Order #${orderNumber} received`,
          },
          body: {
            ar: input.requiresPrescription
              ? "طلبك قيد مراجعة الصيدلي وسيتم التأكيد خلال دقائق."
              : "جاري تجهيز طلبك للتوصيل داخل مدينة السويس.",
            en: input.requiresPrescription
              ? "Your order is pending pharmacist review."
              : "Your order is being prepared for delivery in Suez.",
          },
          createdAt: "الآن / Just now",
          type: "order",
          read: false,
          href: `/orders/${orderNumber}`,
        },
        ...prev,
      ]);
      return newOrder;
    },
    [orders.length]
  );

  const addServiceRequest = React.useCallback(
    ({ type, reference, detail }: ServiceRequestNotice) => {
      setNotifications((prev) => [
        {
          id: `notif-${reference}-${prev.length}`,
          title:
            type === "prescription"
              ? { ar: `تم استلام الروشتة ${reference}`, en: `Prescription ${reference} received` }
              : { ar: `تم استلام طلب التأمين ${reference}`, en: `Insurance request ${reference} received` },
          body: detail,
          createdAt: "الآن / Just now",
          type,
          read: false,
        },
        ...prev,
      ]);
    },
    []
  );

  const addAddress = React.useCallback((address: Omit<SavedAddress, "id">) => {
    setAddresses((prev) => {
      const base = address.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      return [...base, { ...address, id: `addr-${Date.now()}` }];
    });
  }, []);

  const updateAddress = React.useCallback(
    (id: string, address: Omit<SavedAddress, "id">) => {
      setAddresses((prev) =>
        prev.map((a) => {
          if (a.id === id) return { ...address, id };
          return address.isDefault ? { ...a, isDefault: false } : a;
        })
      );
    },
    []
  );

  const deleteAddress = React.useCallback((id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const setDefaultAddress = React.useCallback((id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  }, []);

  const toggleReminder = React.useCallback((id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  }, []);

  const addReminder = React.useCallback(
    (reminder: Omit<MedicationReminder, "id">) => {
      setReminders((prev) => [
        ...prev,
        { ...reminder, id: `rem-${Date.now()}` },
      ]);
    },
    []
  );

  const updateReminder = React.useCallback(
    (id: string, reminder: Omit<MedicationReminder, "id">) => {
      setReminders((prev) =>
        prev.map((r) => (r.id === id ? { ...reminder, id } : r))
      );
    },
    []
  );

  const deleteReminder = React.useCallback((id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const markNotificationRead = React.useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = React.useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const value = React.useMemo(
    () => ({
      cartItems,
      cartCount,
      wishlistIds,
      orders,
      addresses,
      reminders,
      notifications,
      unreadNotificationsCount,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      annotateCartItem,
      clearCart,
      toggleWishlist,
      placeOrder,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      toggleReminder,
      addReminder,
      updateReminder,
      deleteReminder,
      markNotificationRead,
      markAllNotificationsRead,
      addServiceRequest,
    }),
    [
      cartItems,
      cartCount,
      wishlistIds,
      orders,
      addresses,
      reminders,
      notifications,
      unreadNotificationsCount,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      annotateCartItem,
      clearCart,
      toggleWishlist,
      placeOrder,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      toggleReminder,
      addReminder,
      updateReminder,
      deleteReminder,
      markNotificationRead,
      markAllNotificationsRead,
      addServiceRequest,
    ]
  );

  return (
    <StorefrontContext.Provider value={value}>
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const ctx = React.useContext(StorefrontContext);
  if (!ctx) {
    throw new Error("useStorefront must be used inside StorefrontProvider");
  }
  return ctx;
}
