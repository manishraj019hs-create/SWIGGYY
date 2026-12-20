# CampusDrop — 90-Second Prototype Narration Script

> **Setup before stepping up:** Keep 1 browser open with **Student (`/walksync` or `/`)**, or use the floating **Judge Demo Bar** (`Demo Studio`) on a single screen (`1440x900`) starting at `http://localhost:3000`. Have **Load Sample / Reset Demo** ready for instant reset.

---

### [0:00 – 0:18] The Campus Problem & Hero Orbit (`/`)
**Action:** Start on `http://localhost:3000`. Rotate the dish orbit (`Next dish` / drag).
> *"At BIT Mesra Deoghar, hostels sit 650 metres from the main gate, delivery riders aren't allowed inside, and the campus canteen closes at 7 PM. Dinner means paying full solo delivery fees and walking 1.3 km round-trip just to stand waiting outside the gate.*
> *CampusDrop fixes this without forcing friends to share one cart: students order individually on their own schedule, while Swiggy batches compatible campus orders into fixed nightly drops."*

### [0:18 – 0:36] Budget Discovery & Checkout (`/discover` -> `/checkout`)
**Action:** Click **Explore Menu** (`/discover`), tap **`≤ ₹149`** in Budget Mode, click **Add**, open `/checkout`, click **Confirm Simulated Payment**.
> *"First, affordability: Budget Mode filters strictly by **final payable**—including pooled delivery and packaging—so under ₹149 actually means under ₹149 at checkout. Placing this simulated order writes straight to our shared database (`CD-XXXX`), alongside an optional read-only adapter connected to Swiggy's official Food MCP schema."*

### [0:36 – 0:55] Operations Consolidation & Rider Dispatch (`/operations` -> `/rider`)
**Action:** Switch Role -> **Operations** (`/operations`), click **Consolidate Unassigned Orders**. Then Switch Role -> **Delivery Partner** (`/rider`), click **1. Accept Batch**, then **Report +5m Delay**.
> *"Switching to Swiggy Operations, our Consolidation Engine batches compatible unassigned orders by slot and restaurant up to rider capacity—never mixing incompatible kitchens.*
> *Now as the Delivery Partner at `/rider`, I accept the batch. Say traffic adds 5 minutes: I tap **Report +5m Delay**."*

### [0:55 – 1:15] Live WalkSync & Student Readiness (`/walksync` / `/track`)
**Action:** Switch to **Student** (`/walksync` and `/track`), show `8:54 PM` departure cue, click **I'm at the gate**.
> *"Back on the student's WalkSync screen: 650 metres at a 9-minute walk plus a 2-minute buffer originally triggered departure at **8:49 PM** for a 9:00 PM drop. Because the rider reported a 5-minute delay, WalkSync automatically shifts departure to **8:54 PM**—saving five minutes of idle standing at the highway gate. Tapping **I'm at the gate** syncs readiness straight back to the rider."*

### [1:15 – 1:35] Single-Use Buddy QR & Honest Unit Economics (`/buddy`, `/rider/scan`, `/operations/analytics`)
**Action:** Show **Buddy Pickup** (`/buddy`) -> authorize friend -> open `/rider/scan`, enter order code, verify collection & re-test lock. Finish on `/operations/analytics`.
> *"If a student is busy studying, they issue a single-use **Buddy Pickup QR pass**. The rider scans it once at Main Gate to close the batch—and a second scan is atomically blocked (`409`).*
> *Finally, in Operations **Unit Economics**, you can stress-test real assumptions: consolidating 40 orders from 25 trips down to 8 saves ₹530 in fulfilment cost, nets +₹130 after ₹400 in student savings, and honestly turns negative if subsidies outrun pooling density. Thank you."*
