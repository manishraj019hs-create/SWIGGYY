import { NextResponse } from "next/server";
import {
  filterCatalogWithSmartIntent,
  parseSmartStudentQuery,
  resolveSwiggyCatalogWithMode,
} from "@/lib/swiggy-mcp";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? "";
    const addressId = url.searchParams.get("addressId") ?? undefined;

    const intent = parseSmartStudentQuery(q);
    const liveSearchTerm =
      intent.dishKeywords[0] ?? intent.cuisineKeywords[0] ?? undefined;

    const resolved = await resolveSwiggyCatalogWithMode({
      query: liveSearchTerm,
      vegOnly: intent.isVegOnly,
      addressId,
    });

    const filtered = filterCatalogWithSmartIntent(resolved.items, intent);

    return NextResponse.json({
      metadata: resolved.metadata,
      intent: filtered.intent,
      items: filtered.items,
      restaurants: resolved.restaurants,
    });
  } catch (error) {
    console.error("GET /api/mcp/search error:", error);
    return NextResponse.json(
      { error: "Smart student search failed." },
      { status: 500 }
    );
  }
}
