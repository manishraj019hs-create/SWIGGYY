import { cookies } from "next/headers";
import {
  buildSimulatedMetadata,
  SimulatedSwiggyMCPAdapter,
} from "./simulated-adapter";
import {
  LiveSwiggyMCPAdapter,
  SwiggyMCPAuthError,
} from "./live-adapter";
import type {
  ISwiggyMCPAdapter,
  SwiggyAdapterMetadata,
  SwiggyAddress,
  SwiggyLiveRestaurant,
  SwiggyMCPMode,
  SwiggyMenuCatalogItem,
} from "./types";

const MODE_COOKIE = "cd_swiggy_mcp_mode";
const simulatedAdapter = new SimulatedSwiggyMCPAdapter();

export async function getConfiguredSwiggyMCPMode(): Promise<SwiggyMCPMode> {
  try {
    const cookieStore = await cookies();
    const override = cookieStore.get(MODE_COOKIE)?.value;
    if (
      override === "simulation" ||
      override === "live" ||
      override === "auto"
    ) {
      return override;
    }
  } catch {
    // Outside request scope (e.g., unit test)
  }

  const envMode = process.env.SWIGGY_MCP_MODE;
  if (envMode === "simulation" || envMode === "live" || envMode === "auto") {
    return envMode;
  }
  return "simulation";
}

export async function setRuntimeSwiggyMCPMode(mode: SwiggyMCPMode) {
  const cookieStore = await cookies();
  cookieStore.set(MODE_COOKIE, mode, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function getSwiggyMCPAdapter(): ISwiggyMCPAdapter {
  return simulatedAdapter;
}

/**
 * Dual-Adapter Factory Resolver supporting `simulation`, `live`, and `auto`.
 * Never silently mislabels simulated data as live data.
 */
export async function resolveSwiggyCatalogWithMode(options?: {
  modeOverride?: SwiggyMCPMode;
  query?: string;
  vegOnly?: boolean;
  nonVegOnly?: boolean;
  maxPrice?: number;
  addressId?: string;
  forceRefresh?: boolean;
}): Promise<{
  metadata: SwiggyAdapterMetadata;
  items: SwiggyMenuCatalogItem[];
  addresses: SwiggyAddress[];
  restaurants: SwiggyLiveRestaurant[];
}> {
  const mode = options?.modeOverride ?? (await getConfiguredSwiggyMCPMode());

  if (mode === "simulation") {
    const sim = await simulatedAdapter.fetchCampusCatalog(options);
    return {
      metadata: buildSimulatedMetadata({
        configuredMode: mode,
        connectionStatus: "SIMULATED_DATA",
      }),
      items: sim.items,
      addresses: [],
      restaurants: [],
    };
  }

  const liveAdapter = new LiveSwiggyMCPAdapter();

  try {
    const liveResult = await liveAdapter.fetchCampusCatalog({
      query: options?.query,
      vegOnly: options?.vegOnly,
      nonVegOnly: options?.nonVegOnly,
      maxPrice: options?.maxPrice,
      addressId: options?.addressId,
      forceRefresh: options?.forceRefresh,
    });

    if (liveResult.items.length === 0 && mode === "auto") {
      const simFallback = await simulatedAdapter.fetchCampusCatalog(options);
      return {
        metadata: buildSimulatedMetadata({
          configuredMode: mode,
          connectionStatus:
            liveResult.metadata.connectionStatus === "NO_SERVICEABLE_RESTAURANTS"
              ? "NO_SERVICEABLE_RESTAURANTS"
              : "SIMULATED_DATA",
          lastError: liveResult.metadata.lastError,
        }),
        items: simFallback.items,
        addresses: liveResult.addresses ?? [],
        restaurants: liveResult.restaurants ?? [],
      };
    }

    return {
      metadata: {
        ...liveResult.metadata,
        configuredMode: mode,
      },
      items: liveResult.items,
      addresses: liveResult.addresses ?? [],
      restaurants: liveResult.restaurants ?? [],
    };
  } catch (err) {
    const status =
      err instanceof SwiggyMCPAuthError
        ? "AUTH_REQUIRED"
        : "CONNECTION_UNAVAILABLE";
    const errMsg = err instanceof Error ? err.message : "Swiggy MCP error";

    if (mode === "auto") {
      const simFallback = await simulatedAdapter.fetchCampusCatalog(options);
      return {
        metadata: buildSimulatedMetadata({
          configuredMode: mode,
          connectionStatus: status,
          lastError: errMsg,
        }),
        items: simFallback.items,
        addresses: [],
        restaurants: [],
      };
    }

    // Strict live mode: return empty list + accurate status (no silent simulation)
    return {
      metadata: {
        ...liveAdapter.getMetadata(),
        configuredMode: mode,
        connectionStatus: status,
        statusLabel:
          status === "AUTH_REQUIRED"
            ? "Authentication Required"
            : "Connection Unavailable",
        lastError: errMsg,
      },
      items: [],
      addresses: [],
      restaurants: [],
    };
  }
}

export * from "./types";
export * from "./smart-search";
export * from "./normalizer";
