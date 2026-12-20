import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_URL = "http://localhost:3000";

async function runPlaywrightSuite() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const consoleErrors = [];

  try {
    // Ensure clean demo seed first
    await fetch(`${BASE_URL}/api/demo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "RESET" }),
    });

    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (
        msg.type() === "error" &&
        !msg.text().includes("409 (Conflict)")
      ) {
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (err) => {
      consoleErrors.push(err.message);
    });

    // 1. Desktop Home: Orbit Hero + Overflow check
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert.equal(desktopOverflow, false, "Desktop / must have zero horizontal overflow");

    const dishBefore = await page.locator("h2").first().innerText();
    await page.getByRole("button", { name: "Next dish" }).click();
    await page.waitForTimeout(250);
    const dishAfter = await page.locator("h2").first().innerText();
    assert.notEqual(dishBefore, dishAfter, "Orbit Next button must change active dish");

    // 2. WalkSync interactive 8:49 PM -> 8:54 PM delay check
    await page.goto(`${BASE_URL}/walksync`, { waitUntil: "networkidle" });
    const bodyBeforeDelay = await page.locator("body").innerText();
    assert.ok(bodyBeforeDelay.includes("8:49 PM"), "WalkSync must show 8:49 PM baseline");
    await page.getByRole("button", { name: /Simulate 5-minute delay/i }).click();
    await page.waitForTimeout(500);
    const bodyAfterDelay = await page.locator("body").innerText();
    assert.ok(bodyAfterDelay.includes("8:54 PM"), "WalkSync must recalculate to 8:54 PM");

    // Reset delay back to 0 for clean cross-tab test
    await page.getByRole("button", { name: /Reset to 8:49 PM/i }).click();
    await page.waitForTimeout(400);

    // 3. Cross-Tab Sync Test (Student WalkSync tab + Rider Dashboard tab)
    const riderPage = await context.newPage();
    riderPage.on("console", (msg) => {
      if (
        msg.type() === "error" &&
        !msg.text().includes("409 (Conflict)")
      ) {
        consoleErrors.push(msg.text());
      }
    });
    await riderPage.goto(`${BASE_URL}/rider`, { waitUntil: "networkidle" });
    await riderPage.getByRole("button", { name: /Report \+5m Delay/i }).click();
    await page.waitForTimeout(700);
    const studentSyncedText = await page.locator("body").innerText();
    assert.ok(
      studentSyncedText.includes("8:54 PM"),
      "Cross-tab sync: Student WalkSync tab must update to 8:54 PM when Rider reports +5m delay"
    );

    // 4. Rider Accept Batch + Manifest + QR Scan
    await riderPage.getByRole("button", { name: /1\. Accept Batch/i }).click();
    await riderPage.getByText("ACCEPTED").first().waitFor({ timeout: 5000 });

    await riderPage.goto(`${BASE_URL}/rider/manifest`, { waitUntil: "networkidle" });
    const manifestText = await riderPage.locator("body").innerText();
    assert.ok(manifestText.includes("PKG #1"), "Manifest must show package numbers");

    await riderPage.goto(`${BASE_URL}/rider/scan`, { waitUntil: "networkidle" });
    const firstScanBtn = riderPage.getByRole("button", { name: "Simulate Scan" }).first();
    await firstScanBtn.click();
    await riderPage.getByText("Result: SUCCESS").waitFor({ timeout: 5000 });

    await firstScanBtn.waitFor({ state: "visible", timeout: 5000 });
    await riderPage.waitForFunction(
      () => !document.querySelector('button:disabled')?.textContent?.includes("Simulate Scan")
    );
    await firstScanBtn.click();
    await riderPage.getByText("ALREADY_REDEEMED").waitFor({ timeout: 5000 });

    // 5. Operations Overview + Unit Economics Negative Viability Check
    await page.goto(`${BASE_URL}/operations`, { waitUntil: "networkidle" });
    await page.locator(".recharts-wrapper svg").first().waitFor({ timeout: 5000 });
    const opsCharts = await page.locator(".recharts-wrapper svg").count();
    assert.ok(opsCharts >= 1, "Operations Overview must render Recharts charts");

    await page.goto(`${BASE_URL}/operations/analytics`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Test Negative Viability/i }).click();
    await page.waitForTimeout(250);
    const econText = await page.locator("body").innerText();
    assert.ok(
      econText.includes("Negative Unit Economics"),
      "Unit Economics Simulator must display negative viability honestly"
    );

    // 6. Mobile Responsiveness Check (390x844) across Student, Rider, Operations
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const mobilePage = await mobileContext.newPage();
    for (const route of ["/", "/rider", "/operations"]) {
      await mobilePage.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
      const overflow = await mobilePage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      assert.equal(overflow, false, `Mobile 390px horizontal overflow on ${route}`);
    }

    // 7. Reset Demo cleanly
    await fetch(`${BASE_URL}/api/demo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "RESET" }),
    });

    assert.equal(
      consoleErrors.length,
      0,
      `Console errors detected: ${consoleErrors.join(" | ")}`
    );

    console.log("PLAYWRIGHT_VISUAL_AND_INTERACTION_PASSED");
  } finally {
    await browser.close();
  }
}

runPlaywrightSuite().catch((err) => {
  console.error("Playwright verification failed:", err);
  process.exit(1);
});
