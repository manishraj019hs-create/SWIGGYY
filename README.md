<div align="center">

# Swiggy CampusDrop

### **Good Food. Together. For Less.**
*Order individually. Deliver together. Save collectively.*

Built by **Team Bounty Hunters** (BIT Mesra, Deoghar) for **Swiggy Food for Thought 2.0**

[![CI](https://github.com/manishraj019hs-create/SWIGGYY/actions/workflows/ci.yml/badge.svg)](https://github.com/manishraj019hs-create/SWIGGYY/actions/workflows/ci.yml)
[![Next.js 16](https://img.shields.io/badge/Next.js-16.5-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=000)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma + SQLite](https://img.shields.io/badge/Prisma-6.19%20%2B%20SQLite-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)](./LICENSE)

<br />

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/manishraj019hs-create/SWIGGYY)

[Watch 110s Demo Video](./submission/CampusDrop_Final_Demo.mp4) · [Business Case Deck (PDF)](./submission/CampusDrop_Business_Case_Final.pdf) · [90s Judge Walkthrough](./DEMO_GUIDE.md) · [Judge Q&A](./submission/CampusDrop_Judge_QA.md)

<br />

<img src="./submission/CampusDrop_Thumbnail.png" alt="Swiggy CampusDrop — BIT Mesra, Deoghar" width="90%" />

</div>

---

## The Problem: Why Campus Delivery Breaks at BIT Mesra, Deoghar

At **BIT Mesra, Deoghar Campus**:
- Hostels sit **~650 metres** from the Main Gate (`~1.3 km` round trip).
- Third-party delivery partners **cannot enter campus grounds**.
- The hostel canteen closes at **7:00 PM**, leaving limited late-evening options.
- Solo ordering piles up delivery fees, small-cart surcharges, wasted gate wait time, and unbatched single-order rider trips.

## The Solution: CampusDrop

| Campus Pain Point | CampusDrop Mechanism |
| --- | --- |
| Riders blocked at Main Gate (650 m walk) | **WalkSync** pairs live rider ETA updates with hostel walking duration + 2-minute buffer to trigger just-in-time departure (`9:00 PM` drop → leave at `8:49 PM`; `+5m` rider delay → `8:54 PM`). |
| High solo delivery fees & small-cart charges | **Scheduled Collective Drops** pool individual student orders into fixed evening/night drop windows with shared delivery fees and milestone tiers. |
| Friends already walking to Main Gate | **Buddy Pickup Pass** issues a single-use QR ticket (`CD-PASS-XXXX`) redeemable once with atomic DB duplicate-redemption protection (`409 Conflict`). |
| Fragmented single-order rider trips | **Order Consolidation Engine** batches compatible orders by campus, drop slot, and kitchen up to configurable rider capacity (default `8 orders/batch`). |

> **Transparency Note:** CampusDrop is a **safe hackathon prototype**. Payments, courier telemetry, and illustrative unit-economics models are clearly labeled as simulated. The official **Swiggy Food MCP** adapter (`https://mcp.swiggy.com/food`) is strictly **read-only** for catalog discovery and never places live orders. See [`FEATURE_AUDIT.md`](./FEATURE_AUDIT.md) and [`submission/CampusDrop_Research_Gaps.md`](./submission/CampusDrop_Research_Gaps.md).

---

## Three Connected Experiences

| Student App (`/` · `/discover` · `/walksync` · `/buddy`) | Delivery Partner (`/rider`) | Operations & Unit Economics (`/operations`) |
| :---: | :---: | :---: |
| <img src="./video-production/public/images/shots/hero-orbit.png" alt="Student Hero Orbit" width="280" /> | <img src="./video-production/public/images/shots/rider-dashboard.png" alt="Rider App Dashboard" width="280" /> | <img src="./video-production/public/images/shots/operations-dashboard.png" alt="Swiggy Operations Dashboard" width="280" /> |
| Rotating Food Orbit, Menu Book, Budget Filter (`₹50–₹500` **final payable**), Build Your Hostel Feast tray, WalkSync, Buddy QR, Savings Ledger | Batch workflow (`Accept` → `Pickup` → `Dispatch` → `+5m Delay` → `Arrive` → `Complete`), manifest readiness filters, QR/manual handover | Live DB metrics separating **Measured DB**, **Simulated**, and **Projected** values, 1-click consolidation, drop slots, kitchen metrics |

<details>
<summary><b>View more screenshots (Budget Mode, WalkSync, Buddy QR, Unit Economics)</b></summary>
<br />

| Budget Mode (`≤ ₹149` final payable) | WalkSync (`650m` timing) |
| :---: | :---: |
| <img src="./video-production/public/images/shots/budget-mode.png" alt="Budget Mode" width="420" /> | <img src="./video-production/public/images/shots/walksync.png" alt="WalkSync Simulator" width="420" /> |

| Buddy Pickup QR Pass | Unit Economics Simulator |
| :---: | :---: |
| <img src="./video-production/public/images/shots/buddy-pickup.png" alt="Buddy Pickup QR" width="420" /> | <img src="./video-production/public/images/shots/unit-economics.png" alt="Unit Economics Simulator" width="420" /> |

</details>

---

## Architecture Overview

```mermaid
flowchart LR
    subgraph Clients["Three Connected UI Experiences (Next.js App Router)"]
        S["Student App<br/>/, /discover, /checkout, /walksync, /buddy, /track, /savings"]
        R["Rider App<br/>/rider, /manifest, /scan, /history"]
        O["Operations Dashboard<br/>/operations, /drops, /restaurants, /analytics"]
    end

    subgraph API["Next.js Route Handlers & Real-Time Bus"]
        A["REST APIs<br/>/api/campus-state, /api/orders, /api/consolidate<br/>/api/rider/*, /api/buddy-pass/*, /api/demo, /api/health"]
        SSE["SSE Event Stream<br/>/api/events"]
        MCP["Swiggy Food MCP Adapter<br/>simulation | auto | live (OAuth 2.1 + PKCE)"]
    end

    subgraph Data["Domain & Persistence"]
        ENG["Consolidation Engine · WalkSync Math · Unit Economics"]
        DB[("SQLite via Prisma 6<br/>DropSlot, StudentOrder, DeliveryBatch,<br/>BuddyPass, PickupEvent")]
        EXT["Official Swiggy Food MCP<br/>https://mcp.swiggy.com/food (Read-Only)"]
    end

    S & R & O <--> A
    S & R & O <--"live sync"--> SSE
    A --> ENG --> DB
    A --> SSE
    A --> MCP --> EXT
```

---

## Quick Start (Local Development)

### Prerequisites
- **Node.js 20+** and **npm**

### Setup & Run
```bash
git clone https://github.com/manishraj019hs-create/SWIGGYY.git
cd SWIGGYY
cp .env.example .env

npm ci --include=dev
npx prisma generate
npx prisma db push
npm run dev
```
Open **`http://localhost:3000`**. Demo data seeds **automatically and idempotently** on the first load.

Use the floating **Demo Studio** bar (bottom-right) to step through the full 3-sided scenario (`Student → Operations → Rider → WalkSync → Buddy QR`) or reset cleanly at any time. See [`DEMO_GUIDE.md`](./DEMO_GUIDE.md) for the 90-second judge script.

### Production Build Locally
```bash
npm run build
npm run start
```

---

## Deploy on Render

This repo ships with a ready-to-use **`render.yaml` Blueprint**, health check endpoint (`/api/health`), and safe startup script (`scripts/start-render.mjs`).

### Option A: One-Click Blueprint Deploy
1. Click **Deploy to Render** above (or in Render Dashboard: **New → Blueprint** → connect `https://github.com/manishraj019hs-create/SWIGGYY`).
2. Render reads [`render.yaml`](./render.yaml) automatically:
   - **Build Command:** `npm ci --include=dev && npm run build`
   - **Start Command:** `npm run start:render`
   - **Health Check Path:** `/api/health`
3. Wait for the build to finish and open your `https://<service>.onrender.com` URL!

### Option B: Manual Web Service Setup
- **Runtime:** `Node` (Node 20+)
- **Branch:** `main`
- **Build Command:** `npm ci --include=dev && npm run build`
- **Start Command:** `npm run start:render`
- **Health Check Path:** `/api/health`

### Required & Optional Environment Variables on Render

| Variable | Value on Render | Required? | Notes |
| --- | --- | :---: | --- |
| `NODE_ENV` | `production` | Yes | Standard production mode (`--include=dev` in build command keeps Prisma/Tailwind available) |
| `DATABASE_URL` | `file:./dev.db` | Yes | Use `file:/var/data/campusdrop.db` if attaching a Render Persistent Disk |
| `SWIGGY_MCP_MODE` | `simulation` | Yes | Recommended for public hackathon demos (`simulation` \| `auto` \| `live`) |
| `SWIGGY_MCP_URL` | `https://mcp.swiggy.com/food` | Yes | Official read-only Swiggy Food MCP endpoint |
| `SWIGGY_MCP_OAUTH_ISSUER` | `https://mcp.swiggy.com/auth` | Yes | Swiggy OAuth issuer |
| `SWIGGY_MCP_TOKEN_SECRET` | *(auto-generated 32+ char hex)* | Yes (prod) | Used for AES-256-GCM encrypted OAuth session cookies |
| `SWIGGY_MCP_REDIRECT_URI` | `https://<your-app>.onrender.com/api/mcp/auth/callback` | Optional | Only needed if enabling Live Swiggy OAuth login |

> **Important Free-Tier Note (SQLite on Render):** Render's Free plan has an **ephemeral filesystem**, so SQLite data resets when the service sleeps or redeploys. CampusDrop handles this gracefully by automatically pushing the schema and reseeding the deterministic BIT Deoghar demo dataset on startup. For persistent data across redeploys, upgrade to a Render paid plan, mount a Persistent Disk at `/var/data`, and set `DATABASE_URL=file:/var/data/campusdrop.db` (or migrate `prisma/schema.prisma` to PostgreSQL).
>
> Also note: the in-memory SSE event bus works seamlessly on a single Render instance. Multi-instance horizontal scaling would require Redis/Postgres pub-sub.

---

## Verification & Quality Gates

All core checks run automatically via [GitHub Actions CI](./.github/workflows/ci.yml):

```bash
npx prisma validate
npm run typecheck
npm run lint
npm run test:phase3
npm run test:phase4
npm run build
```

Additional Playwright E2E suites (require running server on `http://localhost:3000`):
```bash
node tests/phase3-e2e.mjs
node tests/phase4-live-verify.mjs
node tests/playwright-verify.mjs
node tests/phase5-ui-audit.mjs
node tests/phase5-e2e-sync.mjs
```

### Measured Lighthouse Scores (Production Build)
| Route | Performance | Accessibility | Best Practices | SEO |
| --- | :---: | :---: | :---: | :---: |
| `/` (Student Home) | **95** | **96** | **100** | **100** |
| `/discover` (Menu & Budget) | **96** | **96** | **100** | **100** |
| `/rider` (Delivery Partner) | **95** | **95** | **100** | **100** |
| `/operations` (Swiggy Ops) | **90** | **96** | **100** | **100** |

*Details & full 9-viewport audit in [`TEST_REPORT.md`](./TEST_REPORT.md).*

---

## Submission & Documentation Pack

| Resource | Link |
| --- | --- |
| 110s Remotion Demo Video (1080p) | [`submission/CampusDrop_Final_Demo.mp4`](./submission/CampusDrop_Final_Demo.mp4) |
| Final Pitch Deck (PDF / PPTX) | [`PDF`](./submission/CampusDrop_Business_Case_Final.pdf) · [`PPTX`](./submission/CampusDrop_Business_Case_Final.pptx) |
| Video Script, Subtitles & Report | [`Demo Script`](./submission/CampusDrop_Demo_Script.md) · [`Subtitles`](./submission/CampusDrop_Subtitles.srt) · [`Production Report`](./submission/CampusDrop_Video_Production_Report.md) |
| Judge Q&A & Research Gaps | [`Judge Q&A`](./submission/CampusDrop_Judge_QA.md) · [`Research Gaps`](./submission/CampusDrop_Research_Gaps.md) |
| Technical & Product Docs | [`ARCHITECTURE.md`](./ARCHITECTURE.md) · [`BUSINESS_LOGIC.md`](./BUSINESS_LOGIC.md) · [`FEATURE_AUDIT.md`](./FEATURE_AUDIT.md) · [`DEMO_GUIDE.md`](./DEMO_GUIDE.md) · [`TEST_REPORT.md`](./TEST_REPORT.md) · [`SUBMISSION_CHECKLIST.md`](./SUBMISSION_CHECKLIST.md) · [`SECURITY.md`](./SECURITY.md) |

---

## Repository Structure

```text
SWIGGYY/
├── prisma/                 # Prisma SQLite schema & seed entrypoint
├── public/images/          # Food photography & OpenGraph preview image
├── scripts/                # Render startup helper (idempotent DB sync + Next server)
├── src/
│   ├── app/                # Next.js App Router pages (Student, Rider, Ops) & API routes
│   ├── components/         # Orbit Hero, Menu Book, Budget Filter, WalkSync, Buddy QR, Ops
│   ├── lib/                # Domain math, consolidation engine, unit economics, MCP, Prisma
│   └── store/              # Zustand client state synced with SQLite + SSE
├── submission/             # Final demo video, pitch decks, Q&A, speaker notes & research gaps
├── tests/                  # Domain/MCP unit tests & Playwright E2E/audit scripts
├── video-production/       # Standalone Remotion video project (excluded from root build)
├── .github/workflows/      # GitHub Actions CI (typecheck, lint, tests, build)
├── render.yaml             # One-click Render Blueprint deployment config
├── LICENSE                 # MIT License
└── CONTRIBUTING.md         # Contributor setup & PR guidelines
```

---

## Team Bounty Hunters

- **Manish Raj** — Birla Institute of Technology, Mesra — Deoghar Campus
- **Aditya Kumar Yadav** — Birla Institute of Technology, Mesra — Deoghar Campus

Built for **Swiggy Food for Thought 2.0**. Licensed under the [MIT License](./LICENSE).
