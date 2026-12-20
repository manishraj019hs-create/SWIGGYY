"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CAMPUS_CONTEXT } from "@/lib/domain/campus-math";
import type {
  SwiggyAdapterMetadata,
  SwiggyMenuCatalogItem,
} from "@/lib/swiggy-mcp/types";

export interface DropSlotDTO {
  id: string;
  code: string;
  label: string;
  subtitle: string;
  cutoffMinutesFromNow: number;
  etaMinutesFromNow: number;
  riderDelayMinutes: number;
  regularDeliveryFee: number;
  pooledDeliveryFee: number;
  participantCount: number;
  maxCapacity: number;
  status: string;
  riderName: string;
  riderVehicle: string;
  riderPhoneMasked: string;
  isSimulated: boolean;
}

export interface BuddyPassDTO {
  id: string;
  token: string;
  orderId: string;
  buddyName: string;
  buddyRollNo: string;
  buddyHostel: string;
  qrDataUrl: string;
  status: string;
  redeemedAt: string | null;
  redeemedBy: string | null;
  expiresAt: string;
}

export interface OrderItemDTO {
  id: string;
  menuItemId: string;
  quantity: number;
  unitPrice: number;
  regularPrice: number;
  menuItem: SwiggyMenuCatalogItem;
}

export interface StudentOrderDTO {
  id: string;
  orderCode: string;
  studentName: string;
  studentRollNo: string;
  hostelName: string;
  dropSlotId: string;
  dropSlot: DropSlotDTO;
  itemsTotal: number;
  regularTotal: number;
  regularDelivery: number;
  pooledDelivery: number;
  packagingFee: number;
  finalPayable: number;
  totalSavings: number;
  pickupMode: "SELF" | "BUDDY";
  status: string;
  walkingMins: number;
  walkDistanceM: number;
  walkStartedAt: string | null;
  collectedAt: string | null;
  paymentSimulated: boolean;
  isDemoOrder: boolean;
  items: OrderItemDTO[];
  buddyPass: BuddyPassDTO | null;
  createdAt: string;
}

export interface MonthlySavingsMetricDTO {
  id: string;
  month: string;
  monthOrder: number;
  regularSpend: number;
  campusDropSpend: number;
  totalSaved: number;
  ordersCount: number;
  waitMinutesSaved: number;
  isSimulated: boolean;
}

export interface CartEntry {
  menuItemId: string;
  quantity: number;
}

interface CampusStoreState {
  initialized: boolean;
  isLoading: boolean;
  isMutating: boolean;
  mcpMetadata: SwiggyAdapterMetadata | null;
  menuItems: SwiggyMenuCatalogItem[];
  dropSlots: DropSlotDTO[];
  selectedDropSlotId: string | null;
  selectedHostel: string;
  activeOrder: StudentOrderDTO | null;
  orders: StudentOrderDTO[];
  monthlyMetrics: MonthlySavingsMetricDTO[];
  cart: CartEntry[];
  cartOpen: boolean;
  budgetMax: number | null;
  appliedOfferCode: string | null;
  soundEnabled: boolean;
  demoPanelOpen: boolean;
  toast: { id: number; message: string; tone?: "info" | "success" | "alert" } | null;

  fetchCampusState: () => Promise<void>;
  selectDropSlot: (slotId: string) => void;
  setSelectedHostel: (hostel: string) => void;
  setBudgetMax: (max: number | null) => void;
  applyOffer: (code: string | null) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setCartOpen: (open: boolean) => void;
  setDemoPanelOpen: (open: boolean) => void;
  addToCart: (menuItemId: string) => void;
  decrementFromCart: (menuItemId: string) => void;
  removeFromCart: (menuItemId: string) => void;
  clearCart: () => void;
  showToast: (message: string, tone?: "info" | "success" | "alert") => void;
  clearToast: () => void;

  placeOrder: (payload: {
    studentName: string;
    studentRollNo: string;
    hostelName: string;
    dropSlotId: string;
    pickupMode: "SELF" | "BUDDY";
    walkingMins: number;
    buddyName?: string;
    buddyRollNo?: string;
    buddyHostel?: string;
  }) => Promise<StudentOrderDTO | null>;

  updateWalkingMins: (orderId: string, walkingMins: number) => Promise<void>;
  markWalkStarted: (orderId: string) => Promise<void>;
  authorizeBuddyPass: (payload: {
    orderId: string;
    buddyName: string;
    buddyRollNo: string;
    buddyHostel: string;
  }) => Promise<BuddyPassDTO | null>;
  revokeBuddyPass: (passId: string) => Promise<boolean>;
  redeemBuddyPass: (token: string) => Promise<boolean>;
  runDemoAction: (
    action: "RESET" | "ADVANCE_STAGE" | "SET_STAGE" | "DELAY_RIDER",
    extra?: { orderId?: string; stage?: string; delayMinutes?: number }
  ) => Promise<void>;
}

export const useCampusStore = create<CampusStoreState>()(
  persist(
    (set, get) => ({
      initialized: false,
      isLoading: false,
      isMutating: false,
      mcpMetadata: null,
      menuItems: [],
      dropSlots: [],
      selectedDropSlotId: null,
      selectedHostel: CAMPUS_CONTEXT.hostels[0],
      activeOrder: null,
      orders: [],
      monthlyMetrics: [],
      cart: [],
      cartOpen: false,
      budgetMax: null,
      appliedOfferCode: null,
      soundEnabled: false,
      demoPanelOpen: false,
      toast: null,

      showToast: (message, tone = "info") => {
        const id = Date.now();
        set({ toast: { id, message, tone } });
        setTimeout(() => {
          const current = get().toast;
          if (current && current.id === id) {
            set({ toast: null });
          }
        }, 4200);
      },

      clearToast: () => set({ toast: null }),
      selectDropSlot: (slotId) => set({ selectedDropSlotId: slotId }),
      setSelectedHostel: (hostel) => set({ selectedHostel: hostel }),
      setBudgetMax: (max) => set({ budgetMax: max }),
      applyOffer: (code) => {
        set({ appliedOfferCode: code });
        if (code) {
          get().showToast(`Illustrative demo coupon ${code} applied to basket.`, "success");
        }
      },
      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
      setCartOpen: (open) => set({ cartOpen: open }),
      setDemoPanelOpen: (open) => set({ demoPanelOpen: open }),

      addToCart: (menuItemId) => {
        const current = get().cart;
        const existing = current.find((c) => c.menuItemId === menuItemId);
        if (existing) {
          set({
            cart: current.map((c) =>
              c.menuItemId === menuItemId
                ? { ...c, quantity: c.quantity + 1 }
                : c
            ),
          });
        } else {
          set({ cart: [...current, { menuItemId, quantity: 1 }] });
        }
      },

      decrementFromCart: (menuItemId) => {
        const current = get().cart;
        const existing = current.find((c) => c.menuItemId === menuItemId);
        if (!existing) return;
        if (existing.quantity <= 1) {
          set({ cart: current.filter((c) => c.menuItemId !== menuItemId) });
        } else {
          set({
            cart: current.map((c) =>
              c.menuItemId === menuItemId
                ? { ...c, quantity: c.quantity - 1 }
                : c
            ),
          });
        }
      },

      removeFromCart: (menuItemId) => {
        set({ cart: get().cart.filter((c) => c.menuItemId !== menuItemId) });
      },

      clearCart: () => set({ cart: [], appliedOfferCode: null }),

      fetchCampusState: async () => {
        set({ isLoading: true });
        try {
          const res = await fetch("/api/campus-state", { cache: "no-store" });
          if (!res.ok) throw new Error("Failed to load campus state");
          const data = await res.json();
          const currentSelected = get().selectedDropSlotId;
          const validSelected = data.dropSlots.some(
            (s: DropSlotDTO) => s.id === currentSelected
          )
            ? currentSelected
            : data.dropSlots[0]?.id ?? null;

          set({
            initialized: true,
            isLoading: false,
            mcpMetadata: data.mcpMetadata,
            menuItems: data.menuItems,
            dropSlots: data.dropSlots,
            selectedDropSlotId: validSelected,
            activeOrder: data.activeOrder,
            orders: data.orders,
            monthlyMetrics: data.monthlyMetrics,
          });
        } catch (err) {
          console.error(err);
          set({ isLoading: false });
          get().showToast("Could not sync CampusDrop data.", "alert");
        }
      },

      placeOrder: async (payload) => {
        const { cart, clearCart, fetchCampusState, showToast } = get();
        if (cart.length === 0) {
          showToast("Add at least one item before checking out.", "alert");
          return null;
        }
        set({ isMutating: true });
        try {
          const res = await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...payload, items: cart }),
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "Order failed");
          }
          clearCart();
          await fetchCampusState();
          set({ isMutating: false, cartOpen: false });
          showToast(
            `Simulated order ${data.order.orderCode} joined the campus drop!`,
            "success"
          );
          return data.order as StudentOrderDTO;
        } catch (err) {
          set({ isMutating: false });
          showToast(
            err instanceof Error ? err.message : "Order failed",
            "alert"
          );
          return null;
        }
      },

      updateWalkingMins: async (orderId, walkingMins) => {
        const prev = get().activeOrder;
        if (prev && prev.id === orderId) {
          set({ activeOrder: { ...prev, walkingMins } });
        }
        try {
          const res = await fetch(`/api/orders/${orderId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ walkingMins }),
          });
          if (res.ok) {
            const data = await res.json();
            set({ activeOrder: data.order });
          }
        } catch (err) {
          console.error(err);
        }
      },

      markWalkStarted: async (orderId) => {
        set({ isMutating: true });
        try {
          const res = await fetch(`/api/orders/${orderId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ walkStarted: true }),
          });
          if (res.ok) {
            await get().fetchCampusState();
            get().showToast(
              "WalkSync started! Heading 650m toward BIT Main Gate.",
              "success"
            );
          }
        } finally {
          set({ isMutating: false });
        }
      },

      authorizeBuddyPass: async (payload) => {
        set({ isMutating: true });
        try {
          const res = await fetch("/api/buddy-pass", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Failed to create pass");
          await get().fetchCampusState();
          get().showToast(
            `Single-use Buddy Pass ${data.buddyPass.token} ready!`,
            "success"
          );
          return data.buddyPass as BuddyPassDTO;
        } catch (err) {
          get().showToast(
            err instanceof Error ? err.message : "Failed to authorize buddy",
            "alert"
          );
          return null;
        } finally {
          set({ isMutating: false });
        }
      },

      revokeBuddyPass: async (passId) => {
        set({ isMutating: true });
        try {
          const res = await fetch("/api/buddy-pass/revoke", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ passId }),
          });
          const data = await res.json();
          if (!res.ok) {
            get().showToast(data.error || "Could not revoke pass", "alert");
            return false;
          }
          await get().fetchCampusState();
          get().showToast(data.message, "info");
          return true;
        } finally {
          set({ isMutating: false });
        }
      },

      redeemBuddyPass: async (token) => {
        set({ isMutating: true });
        try {
          const res = await fetch("/api/buddy-pass/redeem", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token }),
          });
          const data = await res.json();
          if (!res.ok) {
            get().showToast(data.error || "Redemption blocked", "alert");
            await get().fetchCampusState();
            return false;
          }
          await get().fetchCampusState();
          get().showToast(
            `Pass ${token} redeemed at BIT Main Gate! Order collected.`,
            "success"
          );
          return true;
        } finally {
          set({ isMutating: false });
        }
      },

      runDemoAction: async (action, extra) => {
        set({ isMutating: true });
        try {
          const res = await fetch("/api/demo", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action, ...extra }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Demo action failed");
          await get().fetchCampusState();
          get().showToast(data.message, "info");
        } catch (err) {
          get().showToast(
            err instanceof Error ? err.message : "Demo action failed",
            "alert"
          );
        } finally {
          set({ isMutating: false });
        }
      },
    }),
    {
      name: "campusdrop-client-store",
      partialize: (state) => ({
        cart: state.cart,
        selectedDropSlotId: state.selectedDropSlotId,
        selectedHostel: state.selectedHostel,
        budgetMax: state.budgetMax,
        appliedOfferCode: state.appliedOfferCode,
      }),
    }
  )
);
