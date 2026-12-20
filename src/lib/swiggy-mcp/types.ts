/**
 * Swiggy MCP Integration Boundary
 * -------------------------------------------------------------------------
 * Clean architectural port separating CampusDrop UI & domain logic from
 * external Swiggy MCP tool calls. Currently backed by SimulatedSwiggyMCPAdapter
 * for local hackathon demonstration without inventing live API endpoints or
 * placing real orders.
 */

export interface SwiggyAdapterMetadata {
  adapterMode: "SIMULATED_MCP" | "LIVE_MCP";
  isSimulated: true | false;
  providerLabel: string;
  disclaimer: string;
}

export interface SwiggyMenuCatalogItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  isVeg: boolean;
  regularPrice: number;
  dropPrice: number;
  imageUrl: string;
  prepTimeMins: number;
  calories: number;
  isPopular: boolean;
  restaurant: {
    id: string;
    name: string;
    cuisine: string;
    distanceKm: number;
    rating: number;
    swiggyPartnerId: string;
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

export interface ISwiggyMCPAdapter {
  getMetadata(): SwiggyAdapterMetadata;
  fetchCampusCatalog(filters?: {
    query?: string;
    category?: string;
    vegOnly?: boolean;
    nonVegOnly?: boolean;
    maxPrice?: number;
  }): Promise<{
    metadata: SwiggyAdapterMetadata;
    items: SwiggyMenuCatalogItem[];
  }>;
  estimateConsolidatedQuote(
    request: SwiggyPoolQuoteRequest
  ): Promise<SwiggyPoolQuoteResponse>;
}
