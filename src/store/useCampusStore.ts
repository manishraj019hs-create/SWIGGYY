"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CAMPUS_CONTEXT } from "@/lib/domain/campus-math";
import type {
  SwiggyAdapterMetadata,
  SwiggyAddress,
  SwiggyLiveRestaurant,
  SwiggyMCPMode,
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

export interface DeliveryPartnerDTO {
  id: string;
  code: string;
  name: string;
  phoneMasked: string;
  vehicleNumber: string;
  status: string;
  rating: number;
  completedBatches: number;
  isSimulated: boolean;
}

export interface DeliveryEventDTO {
  id: string;
  batchId: string;
  eventType: string;
  message: string;
  deltaMinutes: number;
  createdAt: string;
}

export interface DeliveryBatchOrderDTO {
  id: string;
  batchId: string;
  orderId: string;
  packageNumber: number;
  assignedAt: string;
  order: StudentOrderDTO;
}

export interface DeliveryBatchDTO {
  id: string;
  batchCode: string;
  campusId: string;
  pickupLocation: string;
  restaurantId: string | null;
  restaurantName: string;
  dropSlotId: string;
  dropSlot: DropSlotDTO;
  riderId: string | null;
  rider: DeliveryPartnerDTO | null;
  orderCount: number;
  capacity: number;
  status: string;
  etaMinutes: number;
  delayMinutes: number;
  departureAt: string | null;
  estimatedArrivalAt: string | null;
  actualArrivalAt: string | null;
  completedAt: string | null;
  isDemoBatch: boolean;
  isSimulated: boolean;
  orders: DeliveryBatchOrderDTO[];
  events: DeliveryEventDTO[];
  createdAt: string;
}

export interface RestaurantDTO {
  id: string;
  slug: string;
  name: string;
  cuisine: string;
  distanceKm: number;
  prepTimeMins: number;
  rating: number;
  isOpen: boolean;
  swiggyPartnerId: string;
  isSimulated: boolean;
  menuItems: SwiggyMenuCatalogItem[];
}

export interface PickupEventDTO {
  id: string;
  orderId: string | null;
  batchId: string | null;
  method: string;
  result: string;
  tokenOrCode: string;
  verifiedBy: string;
  createdAt: string;
}

export interface StudentOrderDTO {
  id: string;
  orderCode: string;
  studentName: string;
  studentRollNo: string;
  hostelName: string;
  campusId: string;
  pickupLocation: string;
  primaryRestaurantId: string | null;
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
  readinessStatus: string;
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

export type DemoRole = "STUDENT" | "RIDER" | "OPERATIONS";

function broadcastCrossTabSync(reason: string) {
  if (typeof window !== "undefined" && "BroadcastChannel" in window) {
    try {
      const ch = new BroadcastChannel("campusdrop-sync");
      ch.postMessage({ reason, at: Date.now() });
      ch.close();
    } catch {
      // ignore unsupported environments
    }
  }
}

interface CampusStoreState {
  initialized: boolean;
  isLoading: boolean;
  isMutating: boolean;
  mcpMetadata: SwiggyAdapterMetadata | null;
  mcpAddresses: SwiggyAddress[];
  mcpRestaurants: SwiggyLiveRestaurant[];
  menuItems: SwiggyMenuCatalogItem[];
  dropSlots: DropSlotDTO[];
  selectedDropSlotId: string | null;
  selectedHostel: string;
  activeOrder: StudentOrderDTO | null;
  orders: StudentOrderDTO[];
  monthlyMetrics: MonthlySavingsMetricDTO[];
  riders: DeliveryPartnerDTO[];
  batches: DeliveryBatchDTO[];
  restaurants: RestaurantDTO[];
  pickupEvents: PickupEventDTO[];
  cart: CartEntry[];
  cartOpen: boolean;
  budgetMax: number | null;
  appliedOfferCode: string | null;
  soundEnabled: boolean;
  demoPanelOpen: boolean;
  demoRole: DemoRole;
  demoStep: number;
  toast: { id: number; message: string; tone?: "info" | "success" | "alert" } | null;

  fetchCampusState: () => Promise<void>;
  selectDropSlot: (slotId: string) => void;
  setSelectedHostel: (hostel: string) => void;
  setBudgetMax: (max: number | null) => void;
  applyOffer: (code: string | null) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setCartOpen: (open: boolean) => void;
  setDemoPanelOpen: (open: boolean) => void;
  setDemoRole: (role: DemoRole) => void;
  setDemoStep: (step: number) => void;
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
  updateReadinessStatus: (
    orderId: string,
    readinessStatus:
      | "PREPARING"
      | "LEAVING_HOSTEL"
      | "WALKING"
      | "AT_GATE"
      | "BUDDY_COLLECTING"
      | "COLLECTED"
  ) => Promise<void>;
  authorizeBuddyPass: (payload: {
    orderId: string;
    buddyName: string;
    buddyRollNo: string;
    buddyHostel: string;
  }) => Promise<BuddyPassDTO | null>;
  revokeBuddyPass: (passId: string) => Promise<boolean>;
  redeemBuddyPass: (token: string) => Promise<boolean>;

  consolidateOrders: (options?: {
    dropSlotId?: string;
    maxCapacity?: number;
  }) => Promise<boolean>;
  performRiderBatchAction: (
    batchId: string,
    action:
      | "ACCEPT_BATCH"
      | "CONFIRM_PICKUP"
      | "START_DELIVERY"
      | "REPORT_DELAY"
      | "ARRIVE_AT_CAMPUS"
      | "COMPLETE_BATCH",
    delayMinutes?: number
  ) => Promise<boolean>;
  verifyRiderCollection: (payload: {
    tokenOrCode: string;
    batchId?: string;
    method?: "QR_SCAN" | "MANUAL_CODE" | "SIMULATED_SCAN";
    verifiedBy?: string;
  }) => Promise<{ ok: boolean; result: string; message: string }>;

  runDemoAction: (
    action:
      | "RESET"
      | "RESET_DEMO_ONLY"
      | "LOAD_SAMPLE_SCENARIO"
      | "CONSOLIDATE"
      | "ASSIGN_RIDER"
      | "ADVANCE_STAGE"
      | "SET_STAGE"
      | "DELAY_RIDER",
    extra?: {
      orderId?: string;
      stage?: string;
      delayMinutes?: number;
      maxCapacity?: number;
    }
  ) => Promise<void>;

  testMcpConnection: () => Promise<void>;
  refreshMcpMenu: () => Promise<void>;
  setMcpMode: (mode: SwiggyMCPMode) => Promise<void>;
  selectMcpAddress: (addressId: string, addressLabel?: string) => Promise<void>;
  disconnectSwiggyMcp: () => Promise<void>;
}

export const useCampusStore = create<CampusStoreState>()(
  persist(
    (set, get) => ({
      initialized: false,
      isLoading: false,
      isMutating: false,
      mcpMetadata: null,
      mcpAddresses: [],
      mcpRestaurants: [],
      menuItems: [],
      dropSlots: [],
      selectedDropSlotId: null,
      selectedHostel: CAMPUS_CONTEXT.hostels[0],
      activeOrder: null,
      orders: [],
      monthlyMetrics: [],
      riders: [],
      batches: [],
      restaurants: [],
      pickupEvents: [],
      cart: [],
      cartOpen: false,
      budgetMax: null,
      appliedOfferCode: null,
      soundEnabled: false,
      demoPanelOpen: false,
      demoRole: "STUDENT",
      demoStep: 1,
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
          get().showToast(
            `Illustrative demo coupon ${code} applied to basket.`,
            "success"
          );
        }
      },
      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
      setCartOpen: (open) => set({ cartOpen: open }),
      setDemoPanelOpen: (open) => set({ demoPanelOpen: open }),
      setDemoRole: (role) => set({ demoRole: role }),
      setDemoStep: (step) => set({ demoStep: step }),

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
            mcpAddresses: data.mcpAddresses ?? [],
            mcpRestaurants: data.mcpRestaurants ?? [],
            menuItems: data.menuItems,
            dropSlots: data.dropSlots,
            selectedDropSlotId: validSelected,
            activeOrder: data.activeOrder,
            orders: data.orders,
            monthlyMetrics: data.monthlyMetrics,
            riders: data.riders ?? [],
            batches: data.batches ?? [],
            restaurants: data.restaurants ?? [],
            pickupEvents: data.pickupEvents ?? [],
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
          if (!res.ok) throw new Error(data.error || "Order failed");
          clearCart();
          await fetchCampusState();
          broadcastCrossTabSync("ORDER_CREATED");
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
            broadcastCrossTabSync("WALK_UPDATED");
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
            body: JSON.stringify({
              walkStarted: true,
              readinessStatus: "WALKING",
            }),
          });
          if (res.ok) {
            await get().fetchCampusState();
            broadcastCrossTabSync("READINESS_UPDATED");
            get().showToast(
              "WalkSync started! Heading 650m toward BIT Main Gate.",
              "success"
            );
          }
        } finally {
          set({ isMutating: false });
        }
      },

      updateReadinessStatus: async (orderId, readinessStatus) => {
        set({ isMutating: true });
        try {
          const res = await fetch(`/api/orders/${orderId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ readinessStatus }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Readiness update failed");
          await get().fetchCampusState();
          broadcastCrossTabSync("READINESS_UPDATED");
          get().showToast(
            `Student readiness synced: ${readinessStatus.replaceAll("_", " ")}`,
            "success"
          );
        } catch (err) {
          get().showToast(
            err instanceof Error ? err.message : "Update failed",
            "alert"
          );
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
          broadcastCrossTabSync("BUDDY_PASS");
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
          broadcastCrossTabSync("BUDDY_REVOKED");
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
          broadcastCrossTabSync("QR_VERIFIED");
          get().showToast(
            `Pass ${token} redeemed at BIT Main Gate! Order collected.`,
            "success"
          );
          return true;
        } finally {
          set({ isMutating: false });
        }
      },

      consolidateOrders: async (options) => {
        set({ isMutating: true });
        try {
          const res = await fetch("/api/consolidate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(options ?? { maxCapacity: 8 }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Consolidation failed");
          await get().fetchCampusState();
          broadcastCrossTabSync("CONSOLIDATED");
          get().showToast(data.message, "success");
          return true;
        } catch (err) {
          get().showToast(
            err instanceof Error ? err.message : "Consolidation failed",
            "alert"
          );
          return false;
        } finally {
          set({ isMutating: false });
        }
      },

      performRiderBatchAction: async (batchId, action, delayMinutes) => {
        set({ isMutating: true });
        try {
          const res = await fetch(`/api/rider/batches/${batchId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action, delayMinutes }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Rider action failed");
          await get().fetchCampusState();
          broadcastCrossTabSync(action);
          get().showToast(
            action === "REPORT_DELAY"
              ? `Delay updated (+${delayMinutes ?? 5}m). Student WalkSync & Ops synced.`
              : `Batch updated: ${data.batch.status}`,
            "success"
          );
          return true;
        } catch (err) {
          get().showToast(
            err instanceof Error ? err.message : "Rider action failed",
            "alert"
          );
          return false;
        } finally {
          set({ isMutating: false });
        }
      },

      verifyRiderCollection: async (payload) => {
        set({ isMutating: true });
        try {
          const res = await fetch("/api/rider/verify-collection", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          await get().fetchCampusState();
          broadcastCrossTabSync("QR_VERIFIED");
          if (!res.ok) {
            get().showToast(data.error || "Verification failed", "alert");
            return {
              ok: false,
              result: data.result ?? "INVALID",
              message: data.error || "Verification failed",
            };
          }
          get().showToast(
            `Verified ${data.orderCode} (${data.collector})`,
            "success"
          );
          return {
            ok: true,
            result: "SUCCESS",
            message: `${data.orderCode} verified (${data.collector})`,
          };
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
          broadcastCrossTabSync(action);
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

      testMcpConnection: async () => {
        set({ isMutating: true });
        try {
          const res = await fetch("/api/mcp/status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "TEST_CONNECTION" }),
          });
          const data = await res.json();
          set({
            mcpMetadata: data.metadata,
            mcpAddresses: data.addresses ?? get().mcpAddresses,
          });
          get().showToast(
            `Swiggy MCP Status: ${data.metadata?.statusLabel ?? "Checked"}`,
            data.metadata?.connectionStatus === "MCP_CONNECTED" ? "success" : "info"
          );
        } finally {
          set({ isMutating: false });
        }
      },

      refreshMcpMenu: async () => {
        set({ isMutating: true });
        try {
          const res = await fetch("/api/mcp/status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "REFRESH_MENU" }),
          });
          const data = await res.json();
          if (data.items) {
            set({
              mcpMetadata: data.metadata,
              mcpAddresses: data.addresses ?? get().mcpAddresses,
              menuItems: data.items,
            });
          } else {
            await get().fetchCampusState();
          }
          get().showToast(
            `Menu refreshed (${data.metadata?.statusLabel ?? "Ready"}).`,
            "info"
          );
        } finally {
          set({ isMutating: false });
        }
      },

      setMcpMode: async (mode) => {
        set({ isMutating: true });
        try {
          const res = await fetch("/api/mcp/status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "SET_MODE", mode }),
          });
          if (res.ok) {
            await get().fetchCampusState();
            get().showToast(`Swiggy MCP mode set to "${mode}".`, "info");
          }
        } finally {
          set({ isMutating: false });
        }
      },

      selectMcpAddress: async (addressId, addressLabel) => {
        set({ isMutating: true });
        try {
          const res = await fetch("/api/mcp/status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "SELECT_ADDRESS",
              addressId,
              addressLabel,
            }),
          });
          const data = await res.json();
          set({
            mcpMetadata: data.metadata,
            mcpAddresses: data.addresses ?? get().mcpAddresses,
            ...(Array.isArray(data.items) && data.items.length > 0
              ? { menuItems: data.items }
              : {}),
          });
          get().showToast("Campus delivery address updated.", "success");
        } finally {
          set({ isMutating: false });
        }
      },

      disconnectSwiggyMcp: async () => {
        set({ isMutating: true });
        try {
          await fetch("/api/mcp/auth/logout", { method: "POST" });
          await get().fetchCampusState();
          get().showToast("Disconnected Swiggy MCP; using Demo Mode.", "info");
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
        demoRole: state.demoRole,
        demoStep: state.demoStep,
      }),
    }
  )
);
