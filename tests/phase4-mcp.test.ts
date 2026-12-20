import assert from "node:assert/strict";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import {
  readSwiggyToolData,
  normalizeSwiggyAddresses,
  normalizeSwiggyMenuItems,
  normalizeSwiggyPriceInr,
  normalizeSwiggyRestaurants,
} from "../src/lib/swiggy-mcp/normalizer";
import {
  parseSmartStudentQuery,
  filterCatalogWithSmartIntent,
} from "../src/lib/swiggy-mcp/smart-search";
import { SimulatedSwiggyMCPAdapter } from "../src/lib/swiggy-mcp/simulated-adapter";
import { LiveSwiggyMCPAdapter } from "../src/lib/swiggy-mcp/live-adapter";

async function runPhase4Tests() {
  console.log("Running CampusDrop Phase 4 Swiggy MCP Verification Suite...");

  // ---------------------------------------------------------------------------
  // 1. Official OAuth Discovery & MCP Endpoint Reachability Check (Live Network)
  // ---------------------------------------------------------------------------
  let liveOAuthReachable = false;
  try {
    const res = await fetch(
      "https://mcp.swiggy.com/.well-known/oauth-authorization-server",
      { signal: AbortSignal.timeout(8000) }
    );
    if (res.ok) {
      const meta = (await res.json()) as {
        authorization_endpoint?: string;
        token_endpoint?: string;
        registration_endpoint?: string;
      };
      assert.equal(meta.authorization_endpoint, "https://mcp.swiggy.com/auth/authorize");
      assert.equal(meta.token_endpoint, "https://mcp.swiggy.com/auth/token");
      assert.equal(meta.registration_endpoint, "https://mcp.swiggy.com/auth/register");
      liveOAuthReachable = true;
    }
  } catch {
    console.log("Note: Live Swiggy OAuth discovery unreachable offline; continuing unit checks.");
  }

  // ---------------------------------------------------------------------------
  // 2. readSwiggyToolData (structuredContent, fallback envelope, error handling)
  // ---------------------------------------------------------------------------
  const structuredResult: CallToolResult = {
    content: [{ type: "text", text: "Found 2 addresses" }],
    structuredContent: {
      addresses: [
        {
          id: "addr_01",
          addressLine: "BIT Mesra Deoghar Main Gate",
          phoneNumber: "+91 9999999999",
          addressCategory: "Campus",
        },
      ],
    },
  };
  const parsedAddr = readSwiggyToolData<{ addresses: unknown[] }>(structuredResult);
  assert.equal(parsedAddr.addresses.length, 1);

  const normalizedAddrs = normalizeSwiggyAddresses(parsedAddr.addresses);
  assert.equal(normalizedAddrs[0].id, "addr_01");
  assert.equal(
    "phoneNumber" in normalizedAddrs[0],
    false,
    "Address normalizer must strip phoneNumber PII"
  );

  // Error envelope check
  assert.throws(() => {
    readSwiggyToolData({
      isError: true,
      content: [{ type: "text", text: '{"success":false,"error":{"message":"Token expired"}}' }],
    });
  }, /Token expired/);

  // ---------------------------------------------------------------------------
  // 3. Menu & Restaurant Normalizer (missing images, out-of-stock, variants, INR)
  // ---------------------------------------------------------------------------
  assert.equal(normalizeSwiggyPriceInr("₹149.00"), 149);
  assert.equal(normalizeSwiggyPriceInr(179), 179);

  const restaurants = normalizeSwiggyRestaurants([
    {
      id: "rest_42",
      name: "Deoghar Spice",
      cuisines: ["North Indian"],
      avgRating: 4.4,
      availabilityStatus: "OPEN",
      deliveryTimeMinutes: 28,
    },
  ]);
  assert.equal(restaurants[0].availabilityStatus, "OPEN");

  const items = normalizeSwiggyMenuItems(
    [
      {
        menu_item_id: "item_1",
        name: "Paneer Bowl",
        price: 145,
        isVeg: true,
        inStock: 0,
        hasVariants: true,
        imageUrl: "", // Missing image
        restaurant_id: "rest_42",
        restaurant_name: "Deoghar Spice",
      },
    ],
    restaurants[0]
  );
  assert.equal(items[0].swiggyMenuItemId, "item_1");
  assert.equal(items[0].inStock, false, "inStock: 0 must normalize to false");
  assert.equal(items[0].hasVariants, true);
  assert.equal(items[0].imageUrl, "");
  assert.equal(items[0].source, "LIVE_SWIGGY_MCP");

  // ---------------------------------------------------------------------------
  // 4. Smart Student Natural-Language Discovery + Deterministic Budget Filter
  // ---------------------------------------------------------------------------
  const sim = new SimulatedSwiggyMCPAdapter();
  const catalog = await sim.fetchCampusCatalog();

  const q1 = parseSmartStudentQuery("Find vegetarian dinner under ₹150");
  assert.equal(q1.isVegOnly, true);
  assert.equal(q1.maxBudget, 150);
  const res1 = filterCatalogWithSmartIntent(catalog.items, q1);
  assert.ok(res1.items.length > 0, "Veg dinner under 150 should match items");
  assert.ok(res1.items.every((i) => i.isVeg && i.dropPrice <= 150));

  const q2 = parseSmartStudentQuery("Find something with paneer under ₹120");
  assert.equal(q2.maxBudget, 120);
  assert.ok(q2.dishKeywords.includes("paneer"));

  const q3 = parseSmartStudentQuery("Show affordable biryani");
  assert.equal(q3.maxBudget, 150);
  assert.ok(q3.dishKeywords.includes("biryani"));

  // Empty result check
  const qEmpty = parseSmartStudentQuery("lobster caviar under ₹50");
  const resEmpty = filterCatalogWithSmartIntent(catalog.items, qEmpty);
  assert.equal(resEmpty.items.length, 0);

  // ---------------------------------------------------------------------------
  // 5. Read-Only Safety Guard on LiveSwiggyMCPAdapter
  // ---------------------------------------------------------------------------
  const liveAdapter = new LiveSwiggyMCPAdapter();
  const internalCall = (
    liveAdapter as unknown as {
      callReadOnlyTool: (c: unknown, n: string, a: unknown) => Promise<unknown>;
    }
  ).callReadOnlyTool;
  await assert.rejects(
    async () => internalCall({}, "place_order", {}),
    /Blocked non-read-only Swiggy MCP tool/
  );

  console.log(
    `PHASE4_UNIT_TESTS_PASSED (Live OAuth metadata verified: ${liveOAuthReachable})`
  );
}

runPhase4Tests().catch((err) => {
  console.error("Phase 4 test failure:", err);
  process.exit(1);
});
