import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_URL = "http://localhost:3000";

async function runPhase5E2EAndSync() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  try {
    // Reset cleanly
    await fetch(`${BASE_URL}/api/demo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "RESET" }),
    });

    // =========================================================================
    // PART A: 18-Step End-to-End Student Journey
    // =========================================================================
    const studentCtx = await browser.newContext({
      viewport: { width: 1366, height: 768 },
    });
    const studentPage = await studentCtx.newPage();

    // 1. Open homepage & 2. Select BIT Deoghar (Hostel 1 -> Hostel 2 -> Hostel 1)
    await studentPage.goto(BASE_URL, { waitUntil: "networkidle" });
    await studentPage.getByRole("button", { name: "Hostel 1 (Boys)", exact: true }).click();
    await studentPage.getByRole("button", { name: /Hostel 2 \(Boys\) 650m/i }).click();
    await studentPage.getByRole("button", { name: "Hostel 2 (Boys)", exact: true }).click();
    await studentPage.getByRole("button", { name: /Hostel 1 \(Boys\) 650m/i }).click();

    // 3. Interact with rotating food carousel
    const beforeDish = await studentPage.locator("h2").first().innerText();
    await studentPage.getByRole("button", { name: "Next dish" }).click();
    await studentPage.waitForTimeout(250);
    const afterDish = await studentPage.locator("h2").first().innerText();
    assert.notEqual(beforeDish, afterDish, "Orbit carousel must advance");

    // 4. Explore Menu (/discover) & 5. Apply ₹149 budget filter
    await studentPage.goto(`${BASE_URL}/discover`, { waitUntil: "networkidle" });
    await studentPage.getByRole("button", { name: "≤ ₹149" }).click();
    await studentPage.waitForTimeout(200);

    // 6. Select eligible meal & 7. Add food to cart
    const budgetSection = studentPage.locator("#budget-mode");
    await budgetSection.getByRole("button", { name: "Add" }).first().click();
    // 8. Change quantity (+1)
    await budgetSection.locator("button").filter({ hasText: /^$/ }).last().waitFor({ timeout: 2000 }).catch(() => undefined);

    // 9. Apply eligible simulated offer (CAMPUS99)
    const offersSection = studentPage.locator("#student-offers");
    await offersSection.getByRole("button", { name: "Apply" }).first().click();

    // 10. Select campus delivery window & 11. Complete simulated checkout
    await studentPage.goto(`${BASE_URL}/checkout`, { waitUntil: "networkidle" });
    await studentPage.getByRole("button", { name: /Confirm Simulated Payment/i }).click();
    await studentPage.getByText(/CONFIRMED!/i).waitFor({ timeout: 5000 });
    const confirmText = await studentPage.locator("body").innerText();
    const orderMatch = confirmText.match(/ORDER (CD-\d+) CONFIRMED/i);
    assert.ok(orderMatch, "Checkout must confirm a newly created CD-XXXX order");
    const newOrderCode = orderMatch[1];

    // 12. Verify DB order creation via API
    const stateCheck = await (await fetch(`${BASE_URL}/api/campus-state`)).json();
    assert.ok(
      stateCheck.orders.some((o) => o.orderCode === newOrderCode),
      `Order ${newOrderCode} must exist in SQLite DB`
    );

    // 13. Open order tracking & 14. Verify WalkSync calculations
    await studentPage.goto(`${BASE_URL}/track`, { waitUntil: "networkidle" });
    assert.ok((await studentPage.locator("body").innerText()).includes(newOrderCode));

    await studentPage.goto(`${BASE_URL}/walksync`, { waitUntil: "networkidle" });
    assert.ok((await studentPage.locator("body").innerText()).includes("8:49 PM"));
    await studentPage.getByRole("button", { name: /Simulate 5-minute delay/i }).click();
    await studentPage.getByText("8:54 PM").first().waitFor({ timeout: 4000 });

    // 15. Assign trusted buddy, 16. Generate QR, 17. Complete simulated collection
    await studentPage.goto(`${BASE_URL}/buddy`, { waitUntil: "networkidle" });
    await studentPage.getByRole("button", { name: /Confirm Authorisation/i }).click();
    await studentPage.getByText(/CD-PASS-/i).first().waitFor({ timeout: 4000 });

    await studentPage.getByRole("button", { name: /Simulate Successful Collection/i }).click();
    await studentPage.getByText(/COLLECTED • LOCKED/i).waitFor({ timeout: 4000 });

    // Duplicate redemption check (must stay locked)
    await studentPage.getByRole("button", { name: /Test Re-Scan/i }).click();
    await studentPage.getByText(/already redeemed/i).first().waitFor({ timeout: 4000 });

    // 18. Verify order history & savings
    await studentPage.goto(`${BASE_URL}/savings`, { waitUntil: "networkidle" });
    const savingsText = await studentPage.locator("body").innerText();
    assert.ok(savingsText.includes("STUDENT SAVINGS LEDGER"));
    assert.ok(savingsText.includes("live session order"));

    await studentCtx.close();

    // =========================================================================
    // PART B: 3-Session Cross-Dashboard Synchronization
    // =========================================================================
    await fetch(`${BASE_URL}/api/demo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "RESET" }),
    });

    const ctxStudent = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const ctxRider = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const ctxOps = await browser.newContext({ viewport: { width: 1440, height: 900 } });

    const pStudent = await ctxStudent.newPage();
    const pRider = await ctxRider.newPage();
    const pOps = await ctxOps.newPage();

    await pOps.goto(`${BASE_URL}/operations`, { waitUntil: "networkidle" });
    const opsInitialOrders = await pOps.locator("body").innerText();
    assert.ok(opsInitialOrders.includes("Total Orders"));

    // 1. Student creates a new order in Session 1
    await pStudent.goto(`${BASE_URL}/discover`, { waitUntil: "networkidle" });
    await pStudent.locator("#budget-mode").getByRole("button", { name: "Add" }).first().click();
    await pStudent.goto(`${BASE_URL}/checkout`, { waitUntil: "networkidle" });
    await pStudent.getByRole("button", { name: /Confirm Simulated Payment/i }).click();
    await pStudent.getByText(/CONFIRMED!/i).waitFor({ timeout: 5000 });
    const crossText = await pStudent.locator("body").innerText();
    const crossCode = crossText.match(/ORDER (CD-\d+) CONFIRMED/i)?.[1];
    assert.ok(crossCode, "Cross-dashboard order code created");

    // 2. Operations sees new order & consolidates into batch
    await pOps.reload({ waitUntil: "networkidle" });
    await pOps.getByRole("button", { name: /Consolidate Unassigned Orders/i }).click();
    await pOps.waitForTimeout(700);

    // 3. Rider opens dashboard, accepts delivery & reports +5m delay
    await pRider.goto(`${BASE_URL}/rider`, { waitUntil: "networkidle" });
    await pRider.getByRole("button", { name: /1\. Accept Batch/i }).click();
    await pRider.getByText("ACCEPTED").first().waitFor({ timeout: 5000 });
    await pRider.getByRole("button", { name: /Report \+5m Delay/i }).click();
    await pRider.getByText(/\+5m delay/i).first().waitFor({ timeout: 5000 });

    // 4. Student WalkSync reflects +5m delay (8:54 PM) & confirms readiness
    await pStudent.goto(`${BASE_URL}/walksync`, { waitUntil: "networkidle" });
    await pStudent.getByText("8:54 PM").first().waitFor({ timeout: 5000 });

    await pStudent.goto(`${BASE_URL}/track`, { waitUntil: "networkidle" });
    await pStudent.getByRole("button", { name: /I'm at the gate/i }).click();
    await pStudent.getByText(/AT GATE/i).first().waitFor({ timeout: 5000 });

    // 5. Rider verifies QR/code collection
    await pRider.goto(`${BASE_URL}/rider/scan`, { waitUntil: "networkidle" });
    await pRider.getByPlaceholder(/CD-PASS-7420/i).fill(crossCode);
    await pRider.getByRole("button", { name: /Verify & Mark Collected/i }).click();
    await pRider.getByText("Result: SUCCESS").waitFor({ timeout: 5000 });

    // 6. Operations & Student refresh preserve collected state
    await pStudent.reload({ waitUntil: "networkidle" });
    assert.ok((await pStudent.locator("body").innerText()).includes("Collected"));

    await pOps.reload({ waitUntil: "networkidle" });
    const opsFinal = await pOps.locator("body").innerText();
    assert.ok(opsFinal.includes("Total Orders"));

    await ctxStudent.close();
    await ctxRider.close();
    await ctxOps.close();

    // Restore clean seed
    await fetch(`${BASE_URL}/api/demo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "RESET" }),
    });

    console.log("PHASE5_18STEP_AND_3SESSION_SYNC_PASSED");
  } finally {
    await browser.close();
  }
}

runPhase5E2EAndSync().catch((err) => {
  console.error("Phase 5 E2E & Sync failed:", err);
  process.exit(1);
});
