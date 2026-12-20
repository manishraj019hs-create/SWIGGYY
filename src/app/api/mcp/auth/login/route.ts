import { NextResponse } from "next/server";
import { beginSwiggyOAuthFlow } from "@/lib/swiggy-mcp/oauth-service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const authorizeUrl = await beginSwiggyOAuthFlow(url.origin);
    return NextResponse.redirect(authorizeUrl);
  } catch (error) {
    console.error("Swiggy MCP OAuth login initiation error:", error);
    const backUrl = new URL("/?mcp_auth=error", req.url);
    return NextResponse.redirect(backUrl);
  }
}
