# CampusDrop System Architecture

## 1. Overview
CampusDrop is a single Next.js App Router full-stack application backed by Prisma + SQLite (`prisma/schema.prisma`), Zustand client state (`src/store/useCampusStore.ts`), Server-Sent Events (`/api/events`) + BroadcastChannel cross-tab sync, and a dual-mode Swiggy Food MCP adapter layer (`src/lib/swiggy-mcp/`).

```
+-----------------------------------------------------------------------+
|                         NEXT.JS APP ROUTER UI                         |
|  Student (/)   |   Rider (/rider/*)   |   Operations (/operations/*)  |
|  Zustand Store + BroadcastChannel + SSE (/api/events) + JudgeDemoBar  |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|                        REST API ROUTES (/api/*)                       |
|  campus-state | orders | consolidate | buddy-pass | rider | demo | mcp|
+------------------+----------------------------------+-----------------+
                   |                                  |
                   v                                  v
+----------------------------------+  +---------------------------------+
|   DOMAIN ENGINE & PRISMA ORM     |  |  SWIGGY MCP ADAPTER LAYER       |
|  - campus-math.ts (WalkSync/Fee) |  |  - SwiggyMCPAdapter interface   |
|  - consolidation-engine.ts       |  |  - SimulatedSwiggyMCPAdapter    |
|  - unit-economics.ts             |  |  - LiveSwiggyMCPAdapter (SDK)   |
|  - seed-service.ts (SQLite)      |  |  - oauth-service (PKCE+GCM)     |
+----------------------------------+  +---------------------------------+
```

---

## 2. Application Routes (27 Build Routes)

### Student Experience (15 Page Routes total across 3 personas)
- `/` — CampusDrop Home (Interactive Food Orbit Hero, Animated Marquee, Live Drop Participation Meter, Build Your Hostel Feast, Menu Book, Budget Mode, WalkSync Story, Buddy Pass, Student Offers)
- `/discover` — Dedicated Flip Menu Book, Budget Filter (`₹50–₹500`), Smart Search, Student Offers
- `/checkout` — Cart review, drop window & pickup mode (`SELF`/`BUDDY`), simulated payment & DB order creation
- `/walksync` — Interactive 650 m hostel-to-gate WalkSync simulator, speed/ETA sliders, `+5m` delay button
- `/buddy` — Trusted friend selector, perforated single-use QR pass generator, revoke & simulated collection
- `/track` — Animated Main Gate stage timeline, student readiness buttons (`I'm leaving now`, `I'm at the gate`, `Assign buddy`), live ETA & pass reference
- `/savings` — Student affordability ledger, completed orders, Recharts monthly spend chart

### Delivery Partner Experience
- `/rider` — Rider dispatch overview, assigned batch, workflow controls, delay reporting
- `/rider/manifest` — Searchable & filterable consolidated batch manifest (`All`, `Ready`, `Walking`, `Buddy Pickup`, `Pending`, `Collected`)
- `/rider/scan` — Handover verification (order/token input, camera trigger with permission fallback, demo scan, duplicate-redemption guard)
- `/rider/history` — Completed campus batches & handover telemetry

### Swiggy Operations Experience
- `/operations` — Operations overview with 10 top KPIs (`Measured DB`, `Simulated`, `Projected`), Drop Window BarChart, Live Batch table, 1-click Consolidation
- `/operations/drops` — Drop slot capacity & window monitoring, manual batch assignment
- `/operations/analytics` — Interactive **Unit Economics Simulator** & financial breakdown
- `/operations/restaurants` — Participating restaurant fulfillment load & category breakdown

---

## 3. Database Schema (`prisma/schema.prisma`)

Core relational models in SQLite:
1. `DropSlot` — Scheduled campus drops (e.g., 9:00 PM), cutoff minutes, pooled vs regular fees, participant count, batch status.
2. `Restaurant` — Partner kitchens serving BIT Deoghar (`Spice Kitchen`, `Baithak Biryani`, `Campus Chai & Snacks`), prep time & rating.
3. `MenuItem` — Dish metadata, category, veg/non-veg flag, regular vs CampusDrop prices, local WebP/JPEG asset path (`/images/food/*`).
4. `StudentOrder` — Order code (`CD-XXXX`), student roll/hostel, financial snapshot (`itemsTotal`, `pooledDelivery`, `finalPayable`, `totalSavings`), `pickupMode`, `readinessStatus`, `status`, `walkingMins`, `etaDelayMins`, `isDemoOrder`.
5. `OrderItem` — Normalized line items linking `StudentOrder` -> `MenuItem`.
6. `BuddyPass` — Single-use verification ticket (`token`, `qrDataUrl`, `buddyName`, `buddyRollNo`, `status`: `ACTIVE` | `REDEEMED` | `REVOKED` | `EXPIRED`, `expiresAt`, `redeemedAt`).
7. `MonthlySavingsMetric` — Student savings history points for `/savings` chart.
8. `DeliveryPartner` — Fleet roster (`RIDER-01`, `RIDER-02`), vehicle, status.
9. `DeliveryBatch` — Consolidated batch (`batchCode`, `campusId`, `restaurantId`, `dropSlotId`, `riderId`, `orderCount`, `capacity`, `etaMinutes`, `delayMinutes`, `status`).
10. `DeliveryBatchOrder` — Unique join (`@unique orderId`) preventing an order from joining multiple batches simultaneously.
11. `DeliveryEvent` & `PickupEvent` — Append-only operational telemetry log for status transitions, rider delays, and QR verification audits.

---

## 4. Real-Time Synchronization

1. **Mutation -> API -> Database (`SQLite`):** Student, Rider, or Operations triggers REST mutation (`/api/orders`, `/api/rider/batches/[id]`, `/api/rider/verify-collection`, `/api/consolidate`, `/api/orders/[id]`).
2. **Server Event Bus -> SSE (`/api/events`):** Backend emits typed domain events (`ORDER_CREATED`, `BATCH_UPDATED`, `DELAY_REPORTED`, `READINESS_UPDATED`, `QR_VERIFIED`, `DEMO_RESET`).
3. **Client Sync:** Same-origin tabs also sync immediately via `BroadcastChannel("campusdrop-sync")` in `useCampusStore`, keeping `/`, `/walksync`, `/track`, `/rider`, and `/operations` consistent across browser sessions and page reloads.

---

## 5. Swiggy Food MCP Architecture (`src/lib/swiggy-mcp/`)

- **Read-Only Discovery Scope:** Uses official `@modelcontextprotocol/sdk` (`StreamableHTTPClientTransport`) against `https://mcp.swiggy.com/food`.
- **OAuth 2.1 + PKCE:** Dynamic Client Registration (RFC 7591) + `S256` code challenge (`/api/mcp/auth/login`, `/api/mcp/auth/callback`, `/api/mcp/auth/logout`), tokens encrypted at rest in HTTP-only AES-256-GCM cookies (never exposed to browser JS).
- **Resilience:** `12s` request timeout, `60s` in-memory cache, retry handling for `429`/`5xx`, automatic fallback to `SimulatedSwiggyMCPAdapter` in `auto` mode with an explicit UI data-source indicator (`LIVE_SWIGGY_MCP` vs `SIMULATED_DEMO`).
- **Safety Guarantee:** Zero live Swiggy cart modification, order placement, address mutation, or real payment APIs are invoked.
