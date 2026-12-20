import { prisma } from "@/lib/prisma";
import { calculatePooledDeliveryFee } from "@/lib/domain/campus-math";
import type {
  ISwiggyMCPAdapter,
  SwiggyAdapterMetadata,
  SwiggyPoolQuoteRequest,
  SwiggyPoolQuoteResponse,
} from "./types";

const SIMULATED_METADATA: SwiggyAdapterMetadata = {
  adapterMode: "SIMULATED_MCP",
  isSimulated: true,
  providerLabel: "Swiggy MCP Bridge (Simulated Local Sandbox)",
  disclaimer:
    "Simulated menu catalog & pooled fee estimates for BIT Mesra, Deoghar Campus. No real Swiggy orders or payments are executed.",
};

export class SimulatedSwiggyMCPAdapter implements ISwiggyMCPAdapter {
  getMetadata(): SwiggyAdapterMetadata {
    return SIMULATED_METADATA;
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
      metadata: SIMULATED_METADATA,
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
        restaurant: {
          id: item.restaurant.id,
          name: item.restaurant.name,
          cuisine: item.restaurant.cuisine,
          distanceKm: item.restaurant.distanceKm,
          rating: item.restaurant.rating,
          swiggyPartnerId: item.restaurant.swiggyPartnerId,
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
      metadata: SIMULATED_METADATA,
      dropSlotCode: slot?.code ?? "DROP-1930",
      participantCount,
      regularDeliveryFee: regularFee,
      pooledDeliveryFee: pooledFee,
      estimatedSavingsPercent: Math.round(
        ((regularFee - pooledFee) / regularFee) * 100
      ),
    };
  }
}
