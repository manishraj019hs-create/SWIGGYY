import { NextResponse } from "next/server";
import {
  getConfiguredSwiggyMCPMode,
  resolveSwiggyCatalogWithMode,
  setRuntimeSwiggyMCPMode,
  type SwiggyMCPMode,
} from "@/lib/swiggy-mcp";
import { LiveSwiggyMCPAdapter } from "@/lib/swiggy-mcp/live-adapter";
import {
  getSwiggyOAuthSession,
  updateSwiggySelectedAddress,
} from "@/lib/swiggy-mcp/oauth-service";
import { buildSimulatedMetadata } from "@/lib/swiggy-mcp/simulated-adapter";

export const dynamic = "force-dynamic";

export async function GET() {
  const mode = await getConfiguredSwiggyMCPMode();
  const session = await getSwiggyOAuthSession();

  if (mode === "simulation") {
    return NextResponse.json({
      authenticated: Boolean(session),
      metadata: buildSimulatedMetadata({
        configuredMode: mode,
        connectionStatus: "SIMULATED_DATA",
      }),
      tools: [],
      addresses: [],
    });
  }

  const live = new LiveSwiggyMCPAdapter();
  const test = await live.testConnection();
  return NextResponse.json({
    authenticated: Boolean(session),
    metadata: { ...test.metadata, configuredMode: mode },
    tools: test.tools,
    addresses: test.addresses,
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action:
        | "TEST_CONNECTION"
        | "REFRESH_MENU"
        | "SET_MODE"
        | "SELECT_ADDRESS";
      mode?: SwiggyMCPMode;
      addressId?: string;
      addressLabel?: string;
    };

    if (body.action === "SET_MODE" && body.mode) {
      await setRuntimeSwiggyMCPMode(body.mode);
      const resolved = await resolveSwiggyCatalogWithMode({
        modeOverride: body.mode,
        forceRefresh: true,
      });
      return NextResponse.json({
        metadata: resolved.metadata,
        addresses: resolved.addresses,
        itemCount: resolved.items.length,
      });
    }

    if (body.action === "SELECT_ADDRESS" && body.addressId) {
      await updateSwiggySelectedAddress(body.addressId, body.addressLabel);
      const resolved = await resolveSwiggyCatalogWithMode({
        addressId: body.addressId,
        forceRefresh: true,
      });
      return NextResponse.json({
        metadata: resolved.metadata,
        addresses: resolved.addresses,
        items: resolved.items,
      });
    }

    if (body.action === "TEST_CONNECTION") {
      const mode = await getConfiguredSwiggyMCPMode();
      const live = new LiveSwiggyMCPAdapter();
      const res = await live.testConnection();
      return NextResponse.json({
        metadata: { ...res.metadata, configuredMode: mode },
        tools: res.tools,
        addresses: res.addresses,
      });
    }

    // REFRESH_MENU
    const resolved = await resolveSwiggyCatalogWithMode({ forceRefresh: true });
    return NextResponse.json({
      metadata: resolved.metadata,
      addresses: resolved.addresses,
      items: resolved.items,
    });
  } catch (error) {
    console.error("POST /api/mcp/status error:", error);
    return NextResponse.json(
      { error: "Failed to execute Swiggy MCP status action." },
      { status: 500 }
    );
  }
}
