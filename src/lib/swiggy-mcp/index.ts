import { SimulatedSwiggyMCPAdapter } from "./simulated-adapter";
import type { ISwiggyMCPAdapter } from "./types";

const simulatedAdapter = new SimulatedSwiggyMCPAdapter();

/**
 * Factory entry point for the Swiggy MCP boundary.
 * Swap this implementation when connecting to an authenticated live Swiggy MCP server.
 */
export function getSwiggyMCPAdapter(): ISwiggyMCPAdapter {
  return simulatedAdapter;
}

export * from "./types";
