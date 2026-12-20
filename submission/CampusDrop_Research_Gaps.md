# CampusDrop — Primary Research Gaps & Validation Plan

> **Document Status:** Working Draft Notice — As of this presentation, CampusDrop relies on documented campus structural observations and modelled operational/financial assumptions. No fabricated student survey statistics or interview quotes are included anywhere in this deck or codebase.

---

## 1. Explicitly Flagged Research Gaps

| # | Missing Evidence Area | Current Proxy / Assumption Used | Why Field Validation Is Required Before Rollout |
| --- | --- | --- | --- |
| **G1** | **Post-7 PM Unmet Dinner Demand Volume** | Assumed ~40 orders/night pooled scenario & 100-student 4-week pilot cohort at BIT Mesra, Deoghar. | Need verified student hostel headcount ordering off-campus >= 3 nights/week after canteen closes at 7:00 PM. |
| **G2** | **Scheduled Window Tolerance Elasticity** | Assumed students accept fixed drop slots (e.g., 8:00 PM / 9:00 PM / 10:30 PM) in exchange for `₹30–₹40` fee savings. | Need measured % of students willing to lock orders 25–30 minutes before drop cutoff vs demanding instant ASAP delivery. |
| **G3** | **Willingness to Walk at Sync Trigger (`WalkSync`)** | Modelled `650 m` walk as `9 minutes` + `2-minute` buffer (`8:49 PM` for `9:00 PM` ETA). | Actual brisk vs casual walking speeds across Hostel 1, Hostel 2, and Girls Hostel vary (`7–12 mins`), affecting gate dwell slack. |
| **G4** | **Rider Batch Handover SLA at Main Gate** | Assumed ₹80/consolidated trip (5–8 orders) covers extra gate dwell time (~8–12 mins handover window). | Must measure actual delivery partner wait-time friction and earnings parity per hour vs two sequential solo trips. |
| **G5** | **Restaurant Batch-Prep Throughput** | Assumed partner kitchens can stage 5–8 sealed individual orders simultaneously within 20–25 minutes without quality loss. | Peak dinner overlaps with walk-in/regular online demand; thermal packaging tests (biryani/rolls/curries over 35–45 mins total cycle) are needed. |
| **G6** | **Hostel Security & Main Gate Holding SOP** | Assumed 1 approved CampusDrop handover bay just outside BIT Deoghar Main Gate with QR pass checks. | Requires written sign-off from hostel administration / gate security to confirm non-obstruction of vehicular entry. |

---

## 2. Pre-Pilot Validation Sprint (5 Days Before Launch)

1. **Structured Campus Survey (`n >= 120` residents across Hostel 1, Hostel 2, Girls Hostel):** Measure post-7 PM dinner frequency, median weekly spend (`₹80–₹200`), acceptable drop window delay, and willingness to pick up for a roommate via Buddy QR.
2. **Timed Physical Walk Audit:** Walk each hostel block to BIT Main Gate at 8:45 PM (`3` trials per hostel) to calibrate per-hostel default walking durations in WalkSync.
3. **Kitchen Shadowing (3 Deoghar Restaurants):** Audit packaging thermal retention after 30 minutes and confirm staggered cutoff lead time before batch dispatch.
4. **Rider Wait Time Baseline:** Observe `10` actual dinner arrivals at BIT Main Gate to establish true baseline solo trip times and gate wait friction before quoting final pilot savings.
