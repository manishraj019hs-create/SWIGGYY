import { NextResponse } from "next/server";
import { completeSwiggyOAuthCallback } from "@/lib/swiggy-mcp/oauth-service";
import { setRuntimeSwiggyMCPMode } from "@/lib/swiggy-mcp";
import { getPublicOrigin } from "@/lib/http/origin";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = getPublicOrigin(req);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  if (oauthError || !code || !state) {
    return NextResponse.redirect(new URL("/?mcp_auth=denied", origin));
  }

  try {
    await completeSwiggyOAuthCallback(code, state);
    await setRuntimeSwiggyMCPMode("auto");
    return NextResponse.redirect(new URL("/?mcp_auth=connected", origin));
  } catch (error) {
    console.error("Swiggy MCP OAuth callback error:", error);
    return NextResponse.redirect(new URL("/?mcp_auth=error", origin));
  }
}
