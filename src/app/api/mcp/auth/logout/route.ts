import { NextResponse } from "next/server";
import { clearSwiggyOAuthSession } from "@/lib/swiggy-mcp/oauth-service";
import { setRuntimeSwiggyMCPMode } from "@/lib/swiggy-mcp";

export async function POST() {
  await clearSwiggyOAuthSession();
  await setRuntimeSwiggyMCPMode("simulation");
  return NextResponse.json({
    ok: true,
    message: "Swiggy MCP session disconnected. Switched to Simulation mode.",
  });
}
