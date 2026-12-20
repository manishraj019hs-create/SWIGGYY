import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_URL = "http://localhost:3000";
const SHOT_DIR =
  "C:\\Users\\bitd\\.gemini\\antigravity\\brain\\20768a1a-3eec-4f7d-b956-de3c5a4073fc\\scratch\\screenshots\\after";

const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

const ROUTES = [
  "/",
  "/discover",
  "/checkout",
  "/walksync",
  "/buddy",
  "/track",
  "/savings",
  "/rider",
  "/rider/manifest",
  "/rider/scan",
  "/rider/history",
  "/operations",
  "/operations/drops",
  "/operations/analytics",
  "/operations/restaurants",
];

async function runAudit() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const findings = [];
  const consoleIssues = [];

  try {
    // Ensure deterministic demo state
    await fetch(`${BASE_URL}/api/demo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "RESET" }),
    });

    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: vp });
      const page = await context.newPage();

      page.on("console", (msg) => {
        if (msg.type() === "error" || msg.text().toLowerCase().includes("hydration")) {
          consoleIssues.push(`[${vp.width}px] ${msg.type()}: ${msg.text()}`);
        }
      });
      page.on("pageerror", (err) => {
        consoleIssues.push(`[${vp.width}px] pageerror: ${err.message}`);
      });

      // Audit all routes on key breakpoints (320, 390, 768, 1024, 1440, 1920)
      // and core routes on every single width (375, 430, 1366)
      const routesForVp =
        [320, 390, 768, 1024, 1440].includes(vp.width)
          ? ROUTES
          : ["/", "/discover", "/walksync", "/rider", "/operations", "/operations/analytics"];

      for (const route of routesForVp) {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(250);

        const metrics = await page.evaluate(() => {
          const overflowX =
            document.documentElement.scrollWidth > window.innerWidth;
          const brokenImgs = Array.from(document.querySelectorAll("img"))
            .filter((img) => img.complete && img.naturalWidth === 0)
            .map((img) => img.getAttribute("src"));

          const clippedButtons = Array.from(
            document.querySelectorAll("button, a")
          )
            .filter((el) => {
              const style = getComputedStyle(el);
              if (style.display === "none" || style.visibility === "hidden" || el.offsetParent === null) {
                return false;
              }
              if (el.closest(".overflow-x-auto")) return false;
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.height > 0 && (r.right > window.innerWidth + 2 || r.left < -2);
            })
            .map((el) => ({
              text: el.textContent?.trim().slice(0, 30),
              right: Math.round(el.getBoundingClientRect().right),
              vw: window.innerWidth,
            }));

          const missingAltImgs = Array.from(document.querySelectorAll("img"))
            .filter((img) => !img.getAttribute("alt"))
            .length;

          const unlabeledButtons = Array.from(
            document.querySelectorAll("button")
          )
            .filter(
              (btn) =>
                !btn.textContent?.trim() &&
                !btn.getAttribute("aria-label") &&
                !btn.getAttribute("title")
            )
            .length;

          return {
            overflowX,
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            brokenImgs,
            clippedButtons,
            missingAltImgs,
            unlabeledButtons,
          };
        });

        if (
          metrics.overflowX ||
          metrics.brokenImgs.length > 0 ||
          metrics.clippedButtons.length > 0 ||
          metrics.missingAltImgs > 0 ||
          metrics.unlabeledButtons > 0
        ) {
          findings.push({ viewport: vp.width, route, ...metrics });
        }

        if (
          (vp.width === 320 || vp.width === 390 || vp.width === 1440) &&
          ["/", "/rider", "/operations"].includes(route)
        ) {
          const safeName = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
          await page.screenshot({
            path: path.join(SHOT_DIR, `${safeName}-${vp.width}.png`),
            fullPage: false,
          });
        }
      }

      await context.close();
    }

    console.log("AUDIT_SUMMARY:", JSON.stringify({ findings, consoleIssues }, null, 2));
  } finally {
    await browser.close();
  }
}

runAudit().catch((e) => {
  console.error("Audit script failed:", e);
  process.exit(1);
});
