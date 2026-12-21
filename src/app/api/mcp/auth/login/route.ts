import { NextResponse } from "next/server";
import { beginSwiggyOAuthFlow } from "@/lib/swiggy-mcp/oauth-service";
import { getPublicOrigin } from "@/lib/http/origin";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const origin = getPublicOrigin(req);
  try {
    const authorizeUrl = await beginSwiggyOAuthFlow(origin);
    return NextResponse.redirect(authorizeUrl);
  } catch (error) {
    console.error("Swiggy MCP OAuth login initiation error:", error);
    const backUrl = new URL("/?mcp_auth=error", origin);
    return NextResponse.redirect(backUrl);
  }
}
