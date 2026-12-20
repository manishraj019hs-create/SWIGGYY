# Swiggy CampusDrop — BIT Mesra, Deoghar Edition

> **Order individually. Deliver together. Save collectively.**

Built for **Swiggy Food for Thought 2.0**, **CampusDrop** is a three-sided campus food delivery platform tailored for **BIT Mesra, Deoghar Campus** — where hostels sit **~650 metres** from the main gate, third-party delivery partners cannot enter campus grounds, the hostel canteen closes at **7:00 PM**, and nearby off-campus restaurant options are sparse.

---

## Core Problem & Solution

| Campus Pain Point | CampusDrop Mechanism |
| --- | --- |
| Delivery partners blocked at Main Gate (650 m walk) | **WalkSync** pairs rider ETA updates with a student's walking duration and 2-minute prep buffer to trigger a just-in-time departure cue (e.g., 9:00 PM ETA -> leave hostel at 8:49 PM; +5m rider delay -> 8:54 PM). |
| High solo delivery fees and small-cart surcharges | **Scheduled Collective Drops** pool individual student orders into fixed evening/night drop windows with shared delivery fees and multi-student milestone savings. |
| Hostel friends already walking to the gate | **Buddy Pickup Pass** generates a single-use cryptographic QR ticket (`CD-PASS-XXXX`) redeemable once at Main Gate and synced atomically with rider verification. |
| Unbatched individual rider trips | **Order Consolidation Engine** groups compatible orders by campus, drop slot, and kitchen up to configurable rider capacity (default 8 orders/batch). |

---

## Three Connected Experiences

1. **Student App (`/` & subroutes):** Interactive Rotating Food Orbit hero, Flip-the-Menu Book, Budget Filter (`₹50–₹500` final payable), Build Your Hostel Feast tray + live receipt, WalkSync simulator, Buddy Pickup Pass QR, Order Tracking, and Savings Ledger.
2. **Delivery Partner App (`/rider`):** Mobile-first rider cockpit with workflow actions (`Accept Batch` -> `Confirm Pickup` -> `Start Delivery` -> `Report +5m Delay` -> `Arrive at Campus` -> `Complete Batch`), searchable manifest with readiness filters, QR/manual handover verification, and batch history.
3. **Swiggy Operations Dashboard (`/operations`):** Real-time SQLite-backed metrics separating **Measured DB**, **Simulated**, and **Projected** values, plus Drop Slot Manager, Kitchen Performance, Business Analytics, and an interactive **Unit Economics Simulator** (allowing both positive and negative outcomes).

---

## Local Setup & Commands

### Prerequisites
- Node.js 20+
- npm

### Installation & Database Setup
```bash
npm install
npx prisma generate
npx prisma db push
```

### Run Development Server
```bash
npm run dev
```

### Run Production Build & Server (Recommended for Judges)
```bash
npm run build
npm run start
```
> Note: `package.json` configures `next build --webpack` cleanly for local Windows / OneDrive environments using Tailwind CSS v4 (`postcss.config.mjs`).

### Run Verification Suites
```bash
npx tsc --noEmit
npm run lint
npx prisma validate
npm run test:phase3
npm run test:phase4
node tests/phase3-e2e.mjs
node tests/phase4-live-verify.mjs
node tests/playwright-verify.mjs
node tests/phase5-ui-audit.mjs
node tests/phase5-e2e-sync.mjs
```

---

## Environment Variables

Copy `.env.example` to `.env`:

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `file:./dev.db` | Local SQLite database via Prisma |
| `SWIGGY_MCP_MODE` | `simulation` | `simulation`, `live`, or `auto` adapter mode |
| `SWIGGY_MCP_URL` | `https://mcp.swiggy.com/food` | Official Swiggy Food MCP endpoint |

Do **not** commit `.env` or `.db` files; tokens and secrets never enter client bundles.

---

## Key Documentation
- [`FEATURE_AUDIT.md`](./FEATURE_AUDIT.md) — Verified status of every feature (Functional vs Simulated)
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — System design, database schema, API & MCP architecture
- [`BUSINESS_LOGIC.md`](./BUSINESS_LOGIC.md) — Pricing, consolidation, WalkSync, and unit economics formulas
- [`DEMO_GUIDE.md`](./DEMO_GUIDE.md) — 90–120 second judge presentation walkthrough
- [`TEST_REPORT.md`](./TEST_REPORT.md) — Automated tests, 9-viewport audit, and Lighthouse scores
- [`SUBMISSION_CHECKLIST.md`](./SUBMISSION_CHECKLIST.md) — Final hackathon readiness verification
