import { prisma } from "@/lib/prisma";
import { calculatePooledDeliveryFee } from "@/lib/domain/campus-math";
import type {
  ISwiggyMCPAdapter,
  SwiggyAdapterMetadata,
  SwiggyConnectionStatus,
  SwiggyMCPMode,
  SwiggyPoolQuoteRequest,
  SwiggyPoolQuoteResponse,
} from "./types";

export function buildSimulatedMetadata(options?: {
  configuredMode?: SwiggyMCPMode;
  connectionStatus?: SwiggyConnectionStatus;
  lastError?: string | null;
}): SwiggyAdapterMetadata {
  const status = options?.connectionStatus ?? "SIMULATED_DATA";
  const labelMap: Record<SwiggyConnectionStatus, string> = {
    MCP_CONNECTED: "Swiggy MCP Connected",
    AUTH_REQUIRED: "Authentication Required",
    SIMULATED_DATA: "Simulated Data",
    CONNECTION_UNAVAILABLE: "Connection Unavailable",
    NO_SERVICEABLE_RESTAURANTS: "No Serviceable Restaurants",
  };

  return {
    adapterMode: "SIMULATED_MCP",
    configuredMode: options?.configuredMode ?? "simulation",
    connectionStatus: status,
    statusLabel: labelMap[status],
    isSimulated: true,
    providerLabel:
      status === "SIMULATED_DATA"
        ? "Swiggy MCP Bridge (Simulated Local Sandbox)"
        : `Simulated Fallback (${labelMap[status]})`,
    disclaimer:
      "Simulated BIT Mesra, Deoghar menu catalog & estimated pooled pricing. Not live Swiggy pricing or real order execution.",
    lastError: options?.lastError ?? null,
    checkedAt: new Date().toISOString(),
  };
}

export class SimulatedSwiggyMCPAdapter implements ISwiggyMCPAdapter {
  getMetadata(): SwiggyAdapterMetadata {
    return buildSimulatedMetadata();
  }

  async fetchCampusCatalog(filters?: {
    query?: string;
    category?: string;
    vegOnly?: boolean;
    nonVegOnly?: boolean;
    maxPrice?: number;
  }) {
    const rawItems = await prisma.menuItem.findMany({
      include: { restaurant: true },
      orderBy: [{ isPopular: "desc" }, { dropPrice: "asc" }],
    });

    const q = filters?.query?.trim().toLowerCase() ?? "";

    const filtered = rawItems.filter((item) => {
      if (filters?.vegOnly && !item.isVeg) return false;
      if (filters?.nonVegOnly && item.isVeg) return false;
      if (
        filters?.category &&
        filters.category !== "All" &&
        item.category.toLowerCase() !== filters.category.toLowerCase()
      ) {
        return false;
      }
      if (filters?.maxPrice && item.dropPrice > filters.maxPrice) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.name} ${item.description} ${item.category} ${item.restaurant.name} ${item.restaurant.cuisine}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return {
      metadata: buildSimulatedMetadata(),
      items: filtered.map((item) => ({
        id: item.id,
        slug: item.slug,
        name: item.name,
        description: item.description,
        category: item.category,
        isVeg: item.isVeg,
        regularPrice: item.regularPrice,
        dropPrice: item.dropPrice,
        imageUrl: item.imageUrl,
        prepTimeMins: item.prepTimeMins,
        calories: item.calories,
        isPopular: item.isPopular,
        source: "SIMULATED" as const,
        inStock: item.restaurant.isOpen,
        restaurant: {
          id: item.restaurant.id,
          name: item.restaurant.name,
          cuisine: item.restaurant.cuisine,
          distanceKm: item.restaurant.distanceKm,
          rating: item.restaurant.rating,
          swiggyPartnerId: item.restaurant.swiggyPartnerId,
          availabilityStatus: item.restaurant.isOpen ? "OPEN" : "CLOSED",
        },
      })),
    };
  }

  async estimateConsolidatedQuote(
    request: SwiggyPoolQuoteRequest
  ): Promise<SwiggyPoolQuoteResponse> {
    const slot = await prisma.dropSlot.findUnique({
      where: { id: request.dropSlotId },
    });

    const participantCount = slot?.participantCount ?? 18;
    const regularFee = slot?.regularDeliveryFee ?? 49;
    const pooledFee = calculatePooledDeliveryFee(participantCount, regularFee);

    return {
      metadata: buildSimulatedMetadata(),
      dropSlotCode: slot?.code ?? "DROP-2100",
      participantCount,
      regularDeliveryFee: regularFee,
      pooledDeliveryFee: pooledFee,
      estimatedSavingsPercent: Math.round(
        ((regularFee - pooledFee) / regularFee) * 100
      ),
    };
  }
}
