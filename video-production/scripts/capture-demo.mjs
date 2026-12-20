import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "../../node_modules/playwright-core/index.mjs";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_URL = "http://localhost:3000";
const ROOT = "c:/Users/bitd/OneDrive/Desktop/swiggy project/video-production";
const FFMPEG = path.join(
  ROOT,
  "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
);
const VIDEO_DIR = path.join(ROOT, "public/recordings");
const TMP_FRAMES = path.join(ROOT, ".tmp-frames");

async function hideDemoBar(page) {
  const hideBtn = page.getByRole("button", { name: /Hide Demo Controls/i });
  if (await hideBtn.isVisible().catch(() => false)) {
    await hideBtn.click();
    await page.waitForTimeout(200);
  }
}

async function snapSpan(page, frameDir, seqRef, ms, intervalMs = 65) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const t0 = Date.now();
    try {
      const buf = await page.screenshot({ type: "jpeg", quality: 90, timeout: 4000 });
      const fPath = path.join(
        frameDir,
        `frame_${String(seqRef.i++).padStart(5, "0")}.jpg`
      );
      fs.writeFileSync(fPath, buf);
    } catch {
      await page.waitForTimeout(50);
    }
    const spent = Date.now() - t0;
    if (spent < intervalMs) {
      await page.waitForTimeout(intervalMs - spent);
    }
  }
}

async function recordClip(browser, name, viewport, fn) {
  console.log("START_CLIP:", name);
  const frameDir = path.join(TMP_FRAMES, name);
  fs.rmSync(frameDir, { recursive: true, force: true });
  fs.mkdirSync(frameDir, { recursive: true });

  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const seqRef = { i: 0 };

  try {
    await fn(page, (ms) => snapSpan(page, frameDir, seqRef, ms));
  } finally {
    await ctx.close();
  }

  if (seqRef.i < 5) {
    throw new Error(`Too few frames captured for ${name}: ${seqRef.i}`);
  }

  const mp4Out = path.join(VIDEO_DIR, `${name}.mp4`);
  execFileSync(
    FFMPEG,
    [
      "-y",
      "-framerate",
      "10",
      "-i",
      path.join(frameDir, "frame_%05d.jpg"),
      "-r",
      "30",
      "-c:v",
      "libx264",
      "-preset",
      "fast",
      "-crf",
      "18",
      "-pix_fmt",
      "yuv420p",
      "-an",
      mp4Out,
    ],
    { stdio: "pipe" }
  );
  console.log("RECORDED_CLIP:", mp4Out, "rawFrames:", seqRef.i);
}

async function main() {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  fs.mkdirSync(TMP_FRAMES, { recursive: true });

  await fetch(`${BASE_URL}/api/demo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "RESET" }),
  });

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  try {
    // CLIP 1: Homepage Hero Orbit + Rotation + Collective Savings Meter
    await recordClip(browser, "01-hero-orbit", { width: 1280, height: 720 }, async (p, snap) => {
      await p.goto(BASE_URL, { waitUntil: "networkidle" });
      await hideDemoBar(p);
      await snap(1000);
      await p.getByRole("button", { name: "Next dish" }).click();
      await snap(950);
      await p.getByRole("button", { name: "Next dish" }).click();
      await snap(950);
      await p.locator("#live-drop").scrollIntoViewIfNeeded();
      await snap(1400);
    });

    // CLIP 2: Affordability - Budget Slider + Menu Book + Add to Cart
    await recordClip(browser, "02-affordability", { width: 1280, height: 720 }, async (p, snap) => {
      await p.goto(`${BASE_URL}/discover`, { waitUntil: "networkidle" });
      await hideDemoBar(p);
      await p.locator("#budget-mode").scrollIntoViewIfNeeded();
      await snap(900);
      await p.getByRole("button", { name: "≤ ₹149" }).click();
      await snap(950);
      await p.locator("#budget-mode").getByRole("button", { name: "Add" }).first().click();
      await snap(800);
      await p.locator("#menu-book").scrollIntoViewIfNeeded();
      await snap(1200);
    });

    // CLIP 3: Checkout Confirmation -> DB order creation
    await recordClip(browser, "03-checkout", { width: 1280, height: 720 }, async (p, snap) => {
      await p.goto(`${BASE_URL}/discover`, { waitUntil: "networkidle" });
      await hideDemoBar(p);
      await p.locator("#budget-mode").getByRole("button", { name: "Add" }).first().click();
      await p.goto(`${BASE_URL}/checkout`, { waitUntil: "networkidle" });
      await hideDemoBar(p);
      await snap(1100);
      await p.getByRole("button", { name: /Confirm Simulated Payment/i }).click();
      await p.getByText(/CONFIRMED!/i).waitFor({ timeout: 5000 });
      await snap(1600);
    });

    // CLIP 4: WalkSync Simulation + 5-min delay trigger (8:49 -> 8:54 PM)
    await recordClip(browser, "04-walksync", { width: 1280, height: 720 }, async (p, snap) => {
      await p.goto(`${BASE_URL}/walksync`, { waitUntil: "networkidle" });
      await hideDemoBar(p);
      await snap(1400);
      await p.getByRole("button", { name: /Simulate 5-minute delay/i }).click();
      await snap(1900);
    });

    // CLIP 5: Buddy Pickup QR + Simulated Collection
    await recordClip(browser, "05-buddy-and-verify", { width: 1280, height: 720 }, async (p, snap) => {
      await p.goto(`${BASE_URL}/buddy`, { waitUntil: "networkidle" });
      await hideDemoBar(p);
      await snap(700);
      await p
        .getByRole("button", { name: /Confirm.*(Authorisation|Refresh Pickup QR)/i })
        .click();
      await snap(1200);
      await p.getByRole("button", { name: /Simulate Successful Collection/i }).click();
      await snap(1400);
    });

    // CLIP 6: Rider Dashboard + Consolidated Manifest + QR Scan
    await recordClip(browser, "06-rider", { width: 430, height: 840 }, async (p, snap) => {
      await p.goto(`${BASE_URL}/rider`, { waitUntil: "networkidle" });
      await hideDemoBar(p);
      await snap(1200);
      await p.goto(`${BASE_URL}/rider/manifest`, { waitUntil: "networkidle" });
      await hideDemoBar(p);
      await snap(1200);
      await p.goto(`${BASE_URL}/rider/scan`, { waitUntil: "networkidle" });
      await hideDemoBar(p);
      await snap(1100);
    });

    // CLIP 7: Operations Overview + Unit Economics (40 orders, 25 -> 8, +130)
    await recordClip(browser, "07-impact", { width: 1280, height: 720 }, async (p, snap) => {
      await p.goto(`${BASE_URL}/operations`, { waitUntil: "networkidle" });
      await hideDemoBar(p);
      await snap(1200);
      await p.goto(`${BASE_URL}/operations/analytics`, { waitUntil: "networkidle" });
      await hideDemoBar(p);
      const targets = [
        ["Participating Students", "40"],
        ["Avg Order Value", "150"],
        ["Baseline Solo Trips", "25"],
        ["Rider Batch Capacity", "5"],
        ["Compatible Kitchen Groups", "1"],
        ["Baseline Cost / Trip", "50"],
        ["Consolidated Cost / Trip", "80"],
        ["Batch Handling / Bagging", "80"],
        ["Student Discount / Order", "10"],
        ["Platform Share of Discount", "100"],
      ];
      for (const [lbl, v] of targets) {
        await p.locator("label", { hasText: lbl }).locator('input[type="range"]').fill(v);
      }
      await snap(1800);
    });

    await fetch(`${BASE_URL}/api/demo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "RESET" }),
    });
  } finally {
    await browser.close();
    fs.rmSync(TMP_FRAMES, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
