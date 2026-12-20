import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const BASE = "http://localhost:3000";
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function run() {
  // 1. Default simulation mode status
  const statusRes = await fetch(`${BASE}/api/mcp/status`);
  assert.equal(statusRes.status, 200);
  const statusJson = await statusRes.json();
  assert.equal(statusJson.metadata.connectionStatus, "SIMULATED_DATA");

  // 2. Smart Student NL Search API
  const searchRes = await fetch(
    `${BASE}/api/mcp/search?q=${encodeURIComponent("Find vegetarian dinner under ₹150")}`
  );
  assert.equal(searchRes.status, 200);
  const searchJson = await searchRes.json();
  assert.equal(searchJson.intent.isVegOnly, true);
  assert.equal(searchJson.intent.maxBudget, 150);
  assert.ok(searchJson.items.length > 0);
  assert.ok(searchJson.items.every((i) => i.isVeg));

  // 3. Auto fallback & Live unauthenticated guard (never mislabels simulated as live)
  const autoRes = await fetch(`${BASE}/api/mcp/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "SET_MODE", mode: "auto" }),
  });
  const autoJson = await autoRes.json();
  assert.equal(autoJson.metadata.connectionStatus, "AUTH_REQUIRED");
  assert.equal(autoJson.metadata.isSimulated, true);
  assert.ok(autoJson.itemCount > 0, "Auto fallback should preserve simulated items");

  const liveRes = await fetch(`${BASE}/api/mcp/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "SET_MODE", mode: "live" }),
  });
  const liveJson = await liveRes.json();
  assert.equal(liveJson.metadata.connectionStatus, "AUTH_REQUIRED");
  assert.equal(liveJson.metadata.isSimulated, false);
  assert.equal(liveJson.itemCount, 0, "Strict live mode without token must return 0 items");

  // Restore simulation mode
  await fetch(`${BASE}/api/mcp/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "SET_MODE", mode: "simulation" }),
  });

  // 4. Real Live Swiggy OAuth 2.1 + PKCE + Dynamic Client Registration Check
  const loginRes = await fetch(`${BASE}/api/mcp/auth/login`, {
    redirect: "manual",
  });
  const location = loginRes.headers.get("location") ?? "";
  assert.ok(
    location.startsWith("https://mcp.swiggy.com/auth/authorize"),
    `Expected redirect to Swiggy OAuth authorize, got: ${location}`
  );
  assert.ok(location.includes("code_challenge_method=S256"));
  assert.ok(location.includes("client_id="));

  // 5. Playwright UI check: Demo Studio Data Source badge + Smart Search in Menu Book
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(BASE, { waitUntil: "networkidle" });

    // Open Demo Studio and verify Swiggy MCP Data Source controls
    await page.getByRole("button", { name: /Demo Studio/i }).click();
    await page.getByText("Data Source").waitFor({ timeout: 4000 });
    await page.getByRole("link", { name: /Connect Swiggy/i }).waitFor({ timeout: 4000 });
    await page.getByRole("button", { name: /Test Connection/i }).click();
    await page.waitForTimeout(400);
    await page.getByRole("button", { name: /Hide Demo Controls/i }).click();

    // Test Smart NL Search inside Menu Book
    const searchInput = page.getByPlaceholder('Try: "veg dinner under ₹150"');
    await searchInput.fill("paneer under ₹150");
    await page.getByText(/Smart Search:.*Veg.*150|Smart Search:.*150/i).waitFor({
      timeout: 4000,
    });
  } finally {
    await browser.close();
  }

  console.log("PHASE4_LIVE_API_OAUTH_AND_UI_PASSED");
}

run().catch((err) => {
  console.error("Phase 4 live verify failed:", err);
  process.exit(1);
});
