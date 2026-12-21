import crypto from "node:crypto";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { calculatePooledDeliveryFee } from "@/lib/domain/campus-math";
import { prisma } from "@/lib/prisma";
import {
  getSwiggyOAuthSession,
  getValidSwiggyAccessToken,
  refreshSwiggyOAuthSession,
} from "./oauth-service";
import {
  normalizeSwiggyAddresses,
  normalizeSwiggyMenuItems,
  normalizeSwiggyRestaurants,
  readSwiggyToolData,
} from "./normalizer";
import type {
  ISwiggyMCPAdapter,
  SwiggyAdapterMetadata,
  SwiggyAddress,
  SwiggyConnectionStatus,
  SwiggyLiveRestaurant,
  SwiggyMenuCatalogItem,
  SwiggyPoolQuoteRequest,
  SwiggyPoolQuoteResponse,
} from "./types";

const READ_ONLY_FOOD_TOOLS = new Set([
  "get_addresses",
  "search_restaurants",
  "search_menu",
  "get_restaurant_menu",
]);

interface CachedDiscovery {
  expiresAt: number;
  addresses: SwiggyAddress[];
  restaurants: SwiggyLiveRestaurant[];
  items: SwiggyMenuCatalogItem[];
  discoveredTools: string[];
  selectedAddressId: string | null;
  selectedAddressLabel: string | null;
}

const sessionCache = new Map<string, CachedDiscovery>();

export class SwiggyMCPAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SwiggyMCPAuthError";
  }
}

export class SwiggyMCPUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SwiggyMCPUnavailableError";
  }
}

function getMcpEndpointUrl(): string {
  return process.env.SWIGGY_MCP_URL || "https://mcp.swiggy.com/food";
}

function hashSessionKey(token: string, suffix: string): string {
  return crypto
    .createHash("sha256")
    .update(`${token}:${suffix}`)
    .digest("hex")
    .slice(0, 24);
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class LiveSwiggyMCPAdapter implements ISwiggyMCPAdapter {
  private lastStatus: SwiggyConnectionStatus = "AUTH_REQUIRED";
  private lastError: string | null = null;
  private discoveredTools: string[] = [];
  private selectedAddressId: string | null = null;
  private selectedAddressLabel: string | null = null;

  getMetadata(): SwiggyAdapterMetadata {
    const labelMap: Record<SwiggyConnectionStatus, string> = {
      MCP_CONNECTED: "Swiggy MCP Connected",
      AUTH_REQUIRED: "Authentication Required",
      SIMULATED_DATA: "Simulated Data",
      CONNECTION_UNAVAILABLE: "Connection Unavailable",
      NO_SERVICEABLE_RESTAURANTS: "No Serviceable Restaurants",
    };

    return {
      adapterMode: "LIVE_MCP",
      configuredMode:
        (process.env.SWIGGY_MCP_MODE as "simulation" | "live" | "auto") ||
        "simulation",
      connectionStatus: this.lastStatus,
      statusLabel: labelMap[this.lastStatus],
      isSimulated: false,
      providerLabel: "Swiggy Food MCP (Read-Only Live Discovery)",
      disclaimer:
        "Live Swiggy menu & restaurant discovery is strictly read-only. CampusDrop checkout & pooling remain simulated.",
      selectedAddressId: this.selectedAddressId,
      selectedAddressLabel: this.selectedAddressLabel,
      discoveredTools: this.discoveredTools,
      lastError: this.lastError,
      checkedAt: new Date().toISOString(),
    };
  }

  private async connectClient(accessToken: string): Promise<Client> {
    const url = new URL(getMcpEndpointUrl());
    const transport = new StreamableHTTPClientTransport(url, {
      requestInit: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        signal: AbortSignal.timeout(12_000),
      },
    });

    const client = new Client({
      name: "campusdrop-read-only-discovery",
      version: "1.0.0",
    });

    await client.connect(transport);
    return client;
  }

  private async callReadOnlyTool<T>(
    client: Client,
    toolName: string,
    args: Record<string, unknown>
  ): Promise<T> {
    if (!READ_ONLY_FOOD_TOOLS.has(toolName)) {
      throw new Error(
        `Blocked non-read-only Swiggy MCP tool "${toolName}". CampusDrop Phase 4 is restricted to read-only discovery.`
      );
    }

    let attempt = 0;
    while (attempt < 3) {
      attempt += 1;
      try {
        const result = (await client.callTool({
          name: toolName,
          arguments: args,
        })) as CallToolResult;
        return readSwiggyToolData<T>(result);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const status = (err as { status?: number })?.status;
        const code = (err as { code?: number })?.code;

        if (status === 401 || code === -32001) {
          throw new SwiggyMCPAuthError("Swiggy MCP session expired or unauthorized.");
        }

        if ((status === 429 || code === -32000) && attempt < 3) {
          await sleep(800 * attempt);
          continue;
        }

        if ((status && status >= 500) && attempt < 3) {
          await sleep(400 * Math.pow(2, attempt));
          continue;
        }

        throw new Error(msg);
      }
    }
    throw new SwiggyMCPUnavailableError("Swiggy MCP retries exhausted.");
  }

  async testConnection(hasRetriedAuth = false): Promise<{
    metadata: SwiggyAdapterMetadata;
    tools: string[];
    addresses: SwiggyAddress[];
  }> {
    let token = await getValidSwiggyAccessToken();
    if (!token) {
      this.lastStatus = "AUTH_REQUIRED";
      this.lastError = "Connect your Swiggy account via OAuth 2.1 to test live MCP.";
      return { metadata: this.getMetadata(), tools: [], addresses: [] };
    }

    let client: Client | null = null;
    try {
      client = await this.connectClient(token);
      const { tools } = await client.listTools();
      this.discoveredTools = tools.map((t) => t.name);

      let addresses: SwiggyAddress[] = [];
      if (this.discoveredTools.includes("get_addresses")) {
        const addrPayload = await this.callReadOnlyTool<{
          addresses?: unknown[];
          resolution?: { defaultAddressId?: string };
        }>(client, "get_addresses", { page: 1, pageSize: 10 });
        addresses = normalizeSwiggyAddresses(addrPayload.addresses);
        const session = await getSwiggyOAuthSession();
        const chosen =
          addresses.find((a) => a.id === session?.selectedAddressId) ??
          addresses.find(
            (a) => a.id === addrPayload.resolution?.defaultAddressId
          ) ??
          addresses[0];
        if (chosen) {
          this.selectedAddressId = chosen.id;
          this.selectedAddressLabel = chosen.addressLine;
        }
      }

      this.lastStatus = "MCP_CONNECTED";
      this.lastError = null;
      return {
        metadata: this.getMetadata(),
        tools: this.discoveredTools,
        addresses,
      };
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (err instanceof SwiggyMCPAuthError || status === 401) {
        if (!hasRetriedAuth) {
          const refreshed = await refreshSwiggyOAuthSession();
          if (refreshed?.accessToken && refreshed.accessToken !== token) {
            token = refreshed.accessToken;
            return this.testConnection(true);
          }
        }
        this.lastStatus = "AUTH_REQUIRED";
        this.lastError = "Swiggy session expired. Please re-authenticate.";
      } else {
        this.lastStatus = "CONNECTION_UNAVAILABLE";
        this.lastError =
          err instanceof Error ? err.message : "Could not reach Swiggy MCP.";
      }
      return { metadata: this.getMetadata(), tools: [], addresses: [] };
    } finally {
      await client?.close().catch(() => undefined);
    }
  }

  async fetchCampusCatalog(filters?: {
    query?: string;
    category?: string;
    vegOnly?: boolean;
    nonVegOnly?: boolean;
    maxPrice?: number;
    addressId?: string;
    forceRefresh?: boolean;
  }) {
    const token = await getValidSwiggyAccessToken();
    if (!token) {
      this.lastStatus = "AUTH_REQUIRED";
      this.lastError = "Authentication required for live Swiggy Food MCP.";
      throw new SwiggyMCPAuthError(this.lastError);
    }

    const session = await getSwiggyOAuthSession();
    const targetAddr = filters?.addressId || session?.selectedAddressId || "";
    const queryStr = filters?.query?.trim() || "biryani";
    const cacheKey = hashSessionKey(token, `${targetAddr}:${queryStr}`);
    const cached = sessionCache.get(cacheKey);

    if (!filters?.forceRefresh && cached && cached.expiresAt > Date.now()) {
      this.discoveredTools = cached.discoveredTools;
      this.selectedAddressId = cached.selectedAddressId;
      this.selectedAddressLabel = cached.selectedAddressLabel;
      this.lastStatus =
        cached.restaurants.length === 0
          ? "NO_SERVICEABLE_RESTAURANTS"
          : "MCP_CONNECTED";
      return {
        metadata: this.getMetadata(),
        items: this.applyLocalReadFilters(cached.items, filters),
        addresses: cached.addresses,
        restaurants: cached.restaurants,
      };
    }

    let client: Client | null = null;
    try {
      client = await this.connectClient(token);
      const { tools } = await client.listTools();
      this.discoveredTools = tools.map((t) => t.name);

      // 1. Resolve saved addresses (no fabricated address IDs)
      let addresses: SwiggyAddress[] = [];
      let activeAddressId = targetAddr;
      if (this.discoveredTools.includes("get_addresses")) {
        const addrData = await this.callReadOnlyTool<{
          addresses?: unknown[];
          resolution?: { defaultAddressId?: string };
        }>(client, "get_addresses", {
          page: 1,
          pageSize: 10,
          ...(targetAddr ? { selectedAddressId: targetAddr } : {}),
        });
        addresses = normalizeSwiggyAddresses(addrData.addresses);
        const chosen =
          addresses.find((a) => a.id === targetAddr) ??
          addresses.find(
            (a) => a.id === addrData.resolution?.defaultAddressId
          ) ??
          addresses[0];
        if (chosen) {
          activeAddressId = chosen.id;
          this.selectedAddressId = chosen.id;
          this.selectedAddressLabel = chosen.addressLine;
        }
      }

      if (!activeAddressId) {
        this.lastStatus = "NO_SERVICEABLE_RESTAURANTS";
        this.lastError =
          "No saved Swiggy delivery address selected or found on this account.";
        return {
          metadata: this.getMetadata(),
          items: [],
          addresses,
          restaurants: [],
        };
      }

      // 2. Discover restaurants for selected address (only OPEN restaurants)
      let restaurants: SwiggyLiveRestaurant[] = [];
      if (this.discoveredTools.includes("search_restaurants")) {
        const restPayload = await this.callReadOnlyTool<{
          restaurants?: unknown[];
          dishes?: unknown[];
        }>(client, "search_restaurants", {
          addressId: activeAddressId,
          query: queryStr,
        });
        restaurants = normalizeSwiggyRestaurants(restPayload.restaurants);
      }

      const openRestaurants = restaurants.filter(
        (r) => !r.availabilityStatus || r.availabilityStatus === "OPEN"
      );

      if (openRestaurants.length === 0) {
        this.lastStatus = "NO_SERVICEABLE_RESTAURANTS";
        this.lastError =
          "No open Swiggy restaurants currently deliver to this saved address.";
        return {
          metadata: this.getMetadata(),
          items: [],
          addresses,
          restaurants,
        };
      }

      // 3. Retrieve menu items via search_menu and/or get_restaurant_menu
      const collectedItems: SwiggyMenuCatalogItem[] = [];
      if (this.discoveredTools.includes("search_menu")) {
        const menuPayload = await this.callReadOnlyTool<{ items?: unknown[] }>(
          client,
          "search_menu",
          {
            addressId: activeAddressId,
            query: queryStr,
            ...(filters?.vegOnly ? { vegFilter: 1 } : {}),
          }
        );
        if (Array.isArray(menuPayload.items)) {
          collectedItems.push(
            ...normalizeSwiggyMenuItems(menuPayload.items, openRestaurants[0])
          );
        }
      }

      // Supplement with top open restaurant menu if search_menu returned few items
      if (
        collectedItems.length < 4 &&
        openRestaurants[0]?.id &&
        this.discoveredTools.includes("get_restaurant_menu")
      ) {
        const restMenu = await this.callReadOnlyTool<{
          restaurant?: unknown;
          categories?: Array<{
            title?: string;
            items?: unknown[];
          }>;
        }>(client, "get_restaurant_menu", {
          addressId: activeAddressId,
          restaurantId: openRestaurants[0].id,
          page: 1,
          pageSize: 3,
        });
        const flatRaw: unknown[] = [];
        for (const cat of restMenu.categories ?? []) {
          for (const it of cat.items ?? []) {
            if (it && typeof it === "object") {
              flatRaw.push({
                ...(it as Record<string, unknown>),
                category: cat.title ?? "Meals",
              });
            }
          }
        }
        collectedItems.push(
          ...normalizeSwiggyMenuItems(flatRaw, openRestaurants[0])
        );
      }

      // Deduplicate by item id
      const deduped = Array.from(
        new Map(collectedItems.map((i) => [i.id, i])).values()
      );

      sessionCache.set(cacheKey, {
        expiresAt: Date.now() + 60_000,
        addresses,
        restaurants,
        items: deduped,
        discoveredTools: this.discoveredTools,
        selectedAddressId: this.selectedAddressId,
        selectedAddressLabel: this.selectedAddressLabel,
      });

      this.lastStatus = "MCP_CONNECTED";
      this.lastError = null;

      return {
        metadata: this.getMetadata(),
        items: this.applyLocalReadFilters(deduped, filters),
        addresses,
        restaurants,
      };
    } catch (err) {
      if (err instanceof SwiggyMCPAuthError) {
        this.lastStatus = "AUTH_REQUIRED";
        this.lastError = err.message;
        throw err;
      }
      this.lastStatus = "CONNECTION_UNAVAILABLE";
      this.lastError =
        err instanceof Error ? err.message : "Swiggy MCP connection failed.";
      throw new SwiggyMCPUnavailableError(this.lastError);
    } finally {
      await client?.close().catch(() => undefined);
    }
  }

  private applyLocalReadFilters(
    items: SwiggyMenuCatalogItem[],
    filters?: {
      vegOnly?: boolean;
      nonVegOnly?: boolean;
      maxPrice?: number;
    }
  ) {
    return items.filter((item) => {
      if (filters?.vegOnly && !item.isVeg) return false;
      if (filters?.nonVegOnly && item.isVeg) return false;
      if (filters?.maxPrice && item.regularPrice > filters.maxPrice) return false;
      return true;
    });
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
      metadata: this.getMetadata(),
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
