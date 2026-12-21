# CampusDrop Business Logic & Financial Assumptions

This document records the exact deterministic formulas implemented in `src/lib/domain/campus-math.ts`, `src/lib/domain/consolidation-engine.ts`, and `src/lib/domain/unit-economics.ts`.

---

## 1. Transparent Student Order Pricing (`campus-math.ts`)

### Pooled Delivery Fee Curve (`calculatePooledDeliveryFee`)
Given `participantCount` in a drop window, `batchBaseDeliveryCost = ₹216`, and `regularDeliveryFee` (default `₹49`):
```ts
share = Math.round(216 / Math.max(1, participantCount))
pooledDeliveryFee = Math.max(9, Math.min(regularDeliveryFee, share))
```
Illustrative checkpoints along the curve:
- `18` students → `₹12` per student (`₹37` delivery savings vs solo `₹49`)
- `24+` students → `₹9` floor per student (`₹40` delivery savings vs solo `₹49`)
- `10` students → `₹22` per student (`₹27` delivery savings)
- `5` students → `₹43` per student (`₹6` delivery savings)
- `1–4` students → capped at `regularDeliveryFee` (`₹49`)

*(Note: `COLLECTIVE_SAVINGS_MILESTONES` in the UI meter shows illustrative 5 / 10 / 20 / 30 student reward tiers separately from the live pooled fee formula.)*

### Final Payable Breakdown (`calculateOrderPricing`)
- `itemsTotal` = sum of `menuItem.dropPrice * qty`
- `regularItemsTotal` = sum of `menuItem.regularPrice * qty`
- `menuSavings` = `max(0, regularItemsTotal - itemsTotal)`
- `pooledDelivery` = `calculatePooledDeliveryFee(slotParticipants, regularDelivery)` (0 when cart is empty)
- `packagingFee` = `₹5` (fixed per order when cart is non-empty)
- `taxes` = `Math.round(itemsTotal * 0.05)` (5% illustrative GST when cart is non-empty)
- `offerDiscount` (illustrative coupon, e.g., `CAMPUS99`, applied only when `itemsTotal >= minCartValue`): flat discount bounded by `finalPayable >= 0`
- `regularGrandTotal` = `regularItemsTotal + regularDelivery + packagingFee + taxes`
- `finalPayable` = `max(0, itemsTotal + pooledDelivery + packagingFee + taxes - offerDiscount)`
- `totalSavings` = `max(0, regularGrandTotal - finalPayable)`

> **Clarity Rule:** Confirmed checkout totals never inflate after placement, and CampusDrop offers/milestone tiers are explicitly labeled as illustrative hackathon demonstration rules rather than official Swiggy promotions.

---

## 2. WalkSync Departure Timing (`calculateWalkSyncClockTimes`)

Anchor parameters for **BIT Mesra, Deoghar**:
- **Hostel to Main Gate distance:** `650 metres`
- **Default walking duration:** `9 minutes` (configurable `5–18 minutes`)
- **Main Gate buffer:** `2 minutes` (configurable prep/gate handover buffer)
- **Target delivery ETA:** e.g. `9:00 PM` (`21:00`)

Formula:
$$\text{DepartureMinute} = \text{BaseEtaMinute} + \text{DelayMins} - (\text{WalkingMins} + \text{BufferMins})$$

Demo benchmark check:
- Initial ETA `9:00 PM` - `(9 + 2)` min = **`8:49 PM`** departure cue.
- Rider reports `+5` min delay -> Updated ETA **`9:05 PM`**, Updated departure **`8:54 PM`**.
- Guardrail: Students who have already clicked **Leaving Hostel / Walking / At Gate** do not receive contradictory earlier/delayed departure reminders.

---

## 3. Order Consolidation Engine (`consolidation-engine.ts`)

Unassigned orders (excluding `COLLECTED` / `CANCELLED`) are grouped strictly by compatibility key:
```
key = `${dropSlotId}::${primaryRestaurantId}::${campusId}::${pickupLocation}`
```
Within each compatible group, orders are chunked sequentially into batches of size `<= maxCapacity` (default `8` orders per rider batch):
$$\text{BatchesForGroup} = \lceil \text{CompatibleOrders} / \text{MaxCapacity} \rceil$$

Safety invariants enforced in SQLite/Prisma:
- Incompatible kitchens, drop slots, campuses, or pickup gates are **never** merged.
- `DeliveryBatchOrder.orderId` has a `@unique` constraint in Prisma, preventing an order from ever belonging to more than one batch, even under concurrent consolidation requests or repeated calls (idempotent behavior).

---

## 4. Unit Economics Simulator (`unit-economics.ts`)

All assumptions and inputs are user-adjustable in `/operations/analytics`:
- **Orders ($N$)**, **Average Order Value ($\text{AOV}$)**
- **Baseline Trips ($T_{\text{base}}$)**, **Rider Batch Capacity ($C$)**
- **Baseline Cost / Trip ($c_{\text{base}}$)**, **Consolidated Cost / Trip ($c_{\text{cons}}$)**
- **Additional Handling Cost ($H$)**, **Student Discount / Order ($d$)**
- **Platform Discount Share ($s_{\text{plat}} \in [0, 100\%]$)** (separating platform-funded vs restaurant-funded discounts)
- **Illustrative Commission Rate ($r_{\text{comm}}$)**

Exact formulas (`calculateUnitEconomics`):
1. `grossOrderValue` = $N \times \text{AOV}$ *(Explicitly distinguished from platform revenue — GOV is NOT Swiggy revenue)*
2. `consolidatedTrips` = $\max(1, \lceil N / C \rceil)$ when $N > 0$
3. `tripsAvoided` = $\max(0, T_{\text{base}} - \text{consolidatedTrips})$
4. `baselineFulfilmentCost` = $T_{\text{base}} \times c_{\text{base}}$
5. `consolidatedFulfilmentCost` = $(\text{consolidatedTrips} \times c_{\text{cons}}) + H$
6. `estimatedOperationalSavings` = `baselineFulfilmentCost - consolidatedFulfilmentCost`
7. `studentDiscountExpenditure` = $N \times d$
8. `platformFundedDiscounts` = `studentDiscountExpenditure * platformShare`
9. `restaurantFundedDiscounts` = `studentDiscountExpenditure - platformFundedDiscounts`
10. `netOperationalImpact` = `estimatedOperationalSavings - platformFundedDiscounts` *(can be negative when discounts or handling costs outweigh batching savings)*
11. `illustrativeCommissionRevenue` = `grossOrderValue * commissionRate`
12. `netImpactWithCommission` = `netOperationalImpact + illustrativeCommissionRevenue`
13. `breakEvenDiscountPerOrder` = `max(0, estimatedOperationalSavings / (N * platformShare))` *(or infinity-safe 0 if 0 orders)*

> **Integrity Rules:** Rider time saved is **never** equated to profit. Unfavorable inputs (e.g., high handling cost, low batch density, or heavy platform-funded subsidies) visibly produce negative `netOperationalImpact` and flag `"Unprofitable / Subsidy Required"`.
