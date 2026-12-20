/**
 * Swiggy MCP Integration Boundary
 * -------------------------------------------------------------------------
 * Strictly read-only discovery integration against Swiggy Food MCP
 * (https://mcp.swiggy.com/food) alongside the local SimulatedSwiggyMCPAdapter.
 * Never places real orders, mutates real carts, or initiates payments.
 */

export type SwiggyMCPMode = "simulation" | "live" | "auto";

export type SwiggyConnectionStatus =
  | "MCP_CONNECTED"
  | "AUTH_REQUIRED"
  | "SIMULATED_DATA"
  | "CONNECTION_UNAVAILABLE"
  | "NO_SERVICEABLE_RESTAURANTS";

export interface SwiggyAdapterMetadata {
  adapterMode: "SIMULATED_MCP" | "LIVE_MCP";
  configuredMode: SwiggyMCPMode;
  connectionStatus: SwiggyConnectionStatus;
  statusLabel: string;
  isSimulated: boolean;
  providerLabel: string;
  disclaimer: string;
  selectedAddressId?: string | null;
  selectedAddressLabel?: string | null;
  discoveredTools?: string[];
  lastError?: string | null;
  checkedAt?: string;
}

export interface SwiggyAddress {
  id: string;
  addressLine: string;
  addressCategory?: string;
  addressTag?: string;
}

export interface SwiggyLiveRestaurant {
  id: string;
  name: string;
  cuisines: string[];
  avgRating?: number;
  areaName?: string;
  distanceKm?: number;
  deliveryTimeMinutes?: number;
  deliveryTimeRange?: string;
  veg?: boolean;
  offer?: string;
  imageUrl?: string;
  availabilityStatus?: string;
  nextOpenTime?: string;
}

export interface SwiggyMenuCatalogItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  isVeg: boolean;
  /** Actual standalone / menu price in INR */
  regularPrice: number;
  /** CampusDrop estimated pooled price in INR (demo estimate, not an official Swiggy promo) */
  dropPrice: number;
  imageUrl: string;
  prepTimeMins: number;
  calories: number;
  isPopular: boolean;
  source?: "SIMULATED" | "LIVE_SWIGGY_MCP";
  inStock?: boolean;
  hasVariants?: boolean;
  hasAddons?: boolean;
  unavailableReason?: string;
  swiggyMenuItemId?: string;
  restaurant: {
    id: string;
    name: string;
    cuisine: string;
    distanceKm: number;
    rating: number;
    swiggyPartnerId: string;
    availabilityStatus?: string;
  };
}

export interface SwiggyPoolQuoteRequest {
  dropSlotId: string;
  itemIds: { menuItemId: string; quantity: number }[];
}

export interface SwiggyPoolQuoteResponse {
  metadata: SwiggyAdapterMetadata;
  dropSlotCode: string;
  participantCount: number;
  regularDeliveryFee: number;
  pooledDeliveryFee: number;
  estimatedSavingsPercent: number;
}

export interface SmartSearchIntent {
  rawQuery: string;
  maxBudget: number | null;
  isVegOnly: boolean;
  isNonVegHint: boolean;
  dishKeywords: string[];
  cuisineKeywords: string[];
  summaryLabel: string;
}

export interface ISwiggyMCPAdapter {
  getMetadata(): SwiggyAdapterMetadata;
  fetchCampusCatalog(filters?: {
    query?: string;
    category?: string;
    vegOnly?: boolean;
    nonVegOnly?: boolean;
    maxPrice?: number;
    addressId?: string;
  }): Promise<{
    metadata: SwiggyAdapterMetadata;
    items: SwiggyMenuCatalogItem[];
    addresses?: SwiggyAddress[];
    restaurants?: SwiggyLiveRestaurant[];
  }>;
  estimateConsolidatedQuote(
    request: SwiggyPoolQuoteRequest
  ): Promise<SwiggyPoolQuoteResponse>;
}
