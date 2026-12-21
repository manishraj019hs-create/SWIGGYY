import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const port = process.env.PORT || "3000";
const host = "0.0.0.0";

// If DATABASE_URL points to a SQLite file path outside repo root (e.g., Render persistent disk /var/data/campusdrop.db),
// make sure its parent directory exists before Prisma pushes the schema.
const dbUrl = process.env.DATABASE_URL || "";
if (dbUrl.startsWith("file:")) {
  const rawPath = dbUrl.slice("file:".length).split("?")[0];
  if (rawPath && rawPath !== ":memory:") {
    const resolved = path.isAbsolute(rawPath)
      ? rawPath
      : path.resolve(cwd, "prisma", rawPath);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
  }
}

console.log("[CampusDrop] Ensuring SQLite schema is synced via Prisma...");
const prismaCli = path.join(cwd, "node_modules", "prisma", "build", "index.js");
const pushResult = spawnSync(
  process.execPath,
  [prismaCli, "db", "push", "--skip-generate"],
  {
    stdio: "inherit",
    env: process.env,
  }
);

if (pushResult.status !== 0) {
  console.error("[CampusDrop] Prisma db push failed.");
  process.exit(pushResult.status ?? 1);
}

// Note: CampusDrop's demo dataset is seeded idempotently on first API request
// inside src/lib/domain/seed-service.ts without wiping persistent records.
console.log(`[CampusDrop] Starting Next.js production server on ${host}:${port}...`);
const nextBin = path.join(cwd, "node_modules", "next", "dist", "bin", "next");
const child = spawn(
  process.execPath,
  [nextBin, "start", "-H", host, "-p", port],
  {
    stdio: "inherit",
    env: process.env,
  }
);

const forwardSignal = (signal) => {
  if (!child.killed) {
    child.kill(signal);
  }
};

process.on("SIGTERM", () => forwardSignal("SIGTERM"));
process.on("SIGINT", () => forwardSignal("SIGINT"));

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 0);
  }
});
