import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import type {
  SwiggyAddress,
  SwiggyLiveRestaurant,
  SwiggyMenuCatalogItem,
} from "./types";

/**
 * Official Swiggy MCP Result Reader (from docs: build/read-tool-results.md)
 * Reads structuredContent first; falls back to JSON envelope in content[0].text.
 * Surfaces server error envelopes cleanly instead of mistaking errors for data.
 */
export function readSwiggyToolData<T = Record<string, unknown>>(
  result: CallToolResult
): T {
  const structured = result.structuredContent as Record<string, unknown> | undefined;
  const block = result.content?.find((b) => b.type === "text");
  const text = block && "text" in block ? block.text : undefined;

  let envelope: Record<string, unknown> | undefined;
  try {
    envelope = text ? (JSON.parse(text) as Record<string, unknown>) : undefined;
  } catch {
    // Prose summary — not JSON
  }

  const failed = (p?: Record<string, unknown>) =>
    p?.success === false && p?.error != null;

  if (result.isError || failed(structured) || failed(envelope)) {
    const errObj = (structured?.error ?? envelope?.error) as
      | { message?: string }
      | string
      | undefined;
    const msg =
      typeof errObj === "string"
        ? errObj
        : errObj?.message ?? text ?? "Swiggy MCP tool call failed";
    throw new Error(msg);
  }

  if (structured && Object.keys(structured).length > 0) {
    return structured as T;
  }

  if (envelope && typeof envelope === "object") {
    const { success: _s, message: _m, data, ...siblings } = envelope;
    void _s;
    void _m;
    if (data === undefined) return siblings as T;
    if (data && typeof data === "object" && !Array.isArray(data)) {
      return { ...siblings, ...(data as Record<string, unknown>) } as T;
    }
    return data as T;
  }

  throw new Error("Swiggy MCP tool result returned no machine-readable payload");
}

/**
 * Normalizes Swiggy price fields (documented in Indian Rupees).
 */
export function normalizeSwiggyPriceInr(rawPrice: unknown): number {
  if (typeof rawPrice === "number" && Number.isFinite(rawPrice)) {
    return Math.max(0, Math.round(rawPrice));
  }
  if (typeof rawPrice === "string") {
    const cleaned = rawPrice.replace(/[^\d.]/g, "");
    const parsed = Number.parseFloat(cleaned);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.round(parsed));
    }
  }
  return 0;
}

/**
 * Strips phone numbers / unnecessary PII per DPDP 2023 minimization guidelines.
 */
export function normalizeSwiggyAddresses(raw: unknown): SwiggyAddress[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === "object"))
    .map((a) => ({
      id: String(a.id ?? ""),
      addressLine: String(a.addressLine ?? "Saved Swiggy Address"),
      addressCategory: a.addressCategory ? String(a.addressCategory) : undefined,
      addressTag: a.addressTag ? String(a.addressTag) : undefined,
    }))
    .filter((a) => a.id.length > 0);
}

export function normalizeSwiggyRestaurants(raw: unknown): SwiggyLiveRestaurant[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === "object"))
    .map((r) => ({
      id: String(r.id ?? ""),
      name: String(r.name ?? "Partner Restaurant"),
      cuisines: Array.isArray(r.cuisines)
        ? r.cuisines.map((c) => String(c))
        : [],
      avgRating:
        typeof r.avgRating === "number" ? r.avgRating : undefined,
      areaName: r.areaName ? String(r.areaName) : undefined,
      distanceKm:
        typeof r.distanceKm === "number" ? r.distanceKm : undefined,
      deliveryTimeMinutes:
        typeof r.deliveryTimeMinutes === "number"
          ? r.deliveryTimeMinutes
          : typeof r.deliveryTime === "number"
          ? r.deliveryTime
          : undefined,
      deliveryTimeRange: r.deliveryTimeRange
        ? String(r.deliveryTimeRange)
        : undefined,
      veg: typeof r.veg === "boolean" ? r.veg : undefined,
      offer: r.offer ? String(r.offer) : undefined,
      imageUrl: r.imageUrl ? String(r.imageUrl) : undefined,
      availabilityStatus: r.availabilityStatus
        ? String(r.availabilityStatus)
        : undefined,
      nextOpenTime: r.nextOpenTime ? String(r.nextOpenTime) : undefined,
    }))
    .filter((r) => r.name.length > 0);
}

/**
 * Normalizes live `search_menu` / `get_restaurant_menu` items into CampusDrop's
 * catalog contract while preserving original Swiggy IDs and distinguishing actual
 * Swiggy menu prices from estimated CampusDrop pooled previews.
 */
export function normalizeSwiggyMenuItems(
  rawItems: unknown[],
  restaurantFallback?: SwiggyLiveRestaurant
): SwiggyMenuCatalogItem[] {
  return rawItems
    .filter((it): it is Record<string, unknown> => Boolean(it && typeof it === "object"))
    .map((it, idx) => {
      const id = String(
        it.menu_item_id ?? it.id ?? `swg-item-${idx}-${Date.now()}`
      );
      const restId = String(
        it.restaurant_id ??
          it.restaurantId ??
          restaurantFallback?.id ??
          "swg-rest"
      );
      const restName = String(
        it.restaurant_name ??
          it.restaurantName ??
          restaurantFallback?.name ??
          "Swiggy Partner"
      );

      const actualMenuPrice = normalizeSwiggyPriceInr(it.price);
      // CampusDrop never claims CampusDrop pooled estimates are official Swiggy promos.
      const estimatedCampusPrice = actualMenuPrice;

      const inStockRaw = it.inStock;
      const inStock =
        typeof inStockRaw === "boolean"
          ? inStockRaw
          : typeof inStockRaw === "number"
          ? inStockRaw > 0
          : true;

      const imageUrl =
        typeof it.imageUrl === "string" && it.imageUrl.startsWith("http")
          ? it.imageUrl
          : typeof it.imageUrl === "string" && it.imageUrl.startsWith("/")
          ? it.imageUrl
          : "";

      const name = String(it.name ?? "Dish");

      return {
        id,
        slug: `${restId}-${id}`,
        name,
        description: it.description
          ? String(it.description)
          : `Live menu item from ${restName}`,
        category: it.category ? String(it.category) : "Meals",
        isVeg: typeof it.isVeg === "boolean" ? it.isVeg : true,
        regularPrice: actualMenuPrice,
        dropPrice: estimatedCampusPrice,
        imageUrl,
        prepTimeMins:
          typeof it.deliveryTimeMinutes === "number"
            ? it.deliveryTimeMinutes
            : restaurantFallback?.deliveryTimeMinutes ?? 25,
        calories: 450,
        isPopular: Boolean(it.isBestseller),
        source: "LIVE_SWIGGY_MCP" as const,
        inStock,
        hasVariants: Boolean(it.hasVariants || it.variations || it.variantsV2),
        hasAddons: Boolean(it.hasAddons || (Array.isArray(it.addons) && it.addons.length > 0)),
        unavailableReason: inStock ? undefined : "Currently out of stock on Swiggy",
        swiggyMenuItemId: id,
        restaurant: {
          id: restId,
          name: restName,
          cuisine:
            restaurantFallback?.cuisines?.join(", ") || "Swiggy Live Partner",
          distanceKm: restaurantFallback?.distanceKm ?? 4.5,
          rating:
            typeof it.restaurantRating === "number"
              ? it.restaurantRating
              : restaurantFallback?.avgRating ?? 4.3,
          swiggyPartnerId: restId,
          availabilityStatus: restaurantFallback?.availabilityStatus ?? "OPEN",
        },
      };
    });
}
