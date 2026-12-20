# CampusDrop Judge Demonstration Guide (90–120 Seconds)

Use the floating **Judge Demo Bar** at the bottom-right of any screen (`Demo Studio`) to walk through the complete 3-sided ecosystem seamlessly in under 2 minutes without touching code or placing real Swiggy orders.

## Fixed Competition Scenario Parameters
- **Campus:** BIT Mesra, Deoghar (`Hostel 1 (Boys)` / `Hostel 2` / `Girls Hostel`)
- **Pickup Hub:** BIT Main Gate (`650 metres` from hostels)
- **WalkSync Baseline:** `9 min` walk + `2 min` buffer -> `9:00 PM` drop = **`8:49 PM`** departure
- **Simulated Rider Delay:** `+5 minutes` -> Updated drop = `9:05 PM`, Updated departure = **`8:54 PM`**

---

## 90-Second Judge Walkthrough Script

### 0:00 – 0:25 | Student Discovery & Affordability (`/`, `/discover`)
1. Open `http://localhost:3000`. Point out the **CampusDrop Hero Orbit** (`Chicken Biryani`, `Paneer Rice Bowl`, etc.) and drag/click dishes to show synchronized campus-pool prices and savings.
2. Scroll briefly through **The More We Join, The More We Save** collective progress meter (5 -> 10 -> 20 -> 30 student tiers) and **Build Your Hostel Feast** receipt.
3. Click **`Explore Menu`** (`/discover`) and click **`≤ ₹149`** in Budget Mode to show real-time filtering by **final payable amount** (including delivery & packaging).

### 0:25 – 0:45 | Order Creation & Consolidation (`/checkout` -> `/operations`)
4. Click **`Add`** on any eligible meal -> open `/checkout` -> click **`Confirm Simulated Payment`**. A live SQLite order (`CD-XXXX`) is created.
5. In the **Judge Demo Bar**, click **Role Switch: Operations** (`/operations`). Show that `Total Orders` increments live from SQLite (`Measured DB`), alongside `Consolidated Batches` and `Gross Order Value (Not Revenue)`.
6. Click **`Consolidate Unassigned Orders`** to show compatible orders grouped into rider batches (max 8/batch).

### 0:45 – 1:15 | Delivery Partner & Real-Time WalkSync (`/rider` <-> `/walksync`)
7. Switch Role -> **Delivery Partner** (`/rider`).
8. Click **`1. Accept Batch`**, **`2. Confirm Pickup`**, and **`Report +5m Delay`**.
9. Switch back to **Student WalkSync** (`/walksync`) or `/track` in a second tab: show the departure time automatically recalculated from **`8:49 PM`** to **`8:54 PM`**, preventing a 5-minute wait outside Main Gate.
10. On `/track`, click **`I'm at the gate`** -> readiness status updates immediately on the Rider's `/rider/manifest`.

### 1:15 – 1:35 | Single-Use Buddy QR Verification (`/buddy` & `/rider/scan`)
11. Open `/buddy` to issue a perforated digital QR pass (`CD-PASS-XXXX`), or open `/rider/scan`, enter the order code / pass token, and click **`Verify & Mark Collected`**.
12. Re-click verify/scan to show the server **atomic duplicate-redemption guard** (`409` / locked).

### 1:35 – 1:55 | Operations Unit Economics (`/operations/analytics`)
13. Open `/operations/analytics` and adjust sliders (`Batch Capacity`, `Handling Cost`, `Platform Subsidy`) to show both profitable consolidation efficiency and honest negative outcomes when subsidies exceed trip savings.

### Anytime Reset
- Click **`Reset Demo`** in the Judge Demo Bar (or `POST /api/demo { "action": "RESET" }`) to cleanly restore the deterministic `BIT Deoghar` baseline in <1 second.
