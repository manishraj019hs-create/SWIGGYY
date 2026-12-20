# CampusDrop — Executive Speaker Notes (5-Slide Pitch)

---

## Slide 1 — The 650-Metre Problem (`~45s`)
**Headline:** *When ordering dinner becomes a 1.3 km journey.*
- **What to say:** Start with the lived reality of BIT Mesra, Deoghar Campus. Hostels sit roughly 650 metres inside campus grounds, third-party riders must wait at the Main Gate, the campus canteen shuts at 7:00 PM, and nearby restaurants are scarce. A student ordering an affordable `₹150` dinner faces high solo delivery charges, idle wait time in the dark, and a 1.3 km round-trip walk.
- **Credibility note (CRITICAL):** Point explicitly to the **"Working Draft — Missing Evidence Flag"** box. Explain clearly to judges that we documented first-hand structural observations cleanly without fabricating survey quotes, and outlined a 5-day pre-pilot survey & timed walk study to quantify unmet evening dinner demand before launch.

---

## Slide 2 — Introducing CampusDrop (`~45s`)
**Headline:** *One campus. Shared deliveries. Individual freedom.*
- **What to say:** Walk across the 4 live product pillars captured directly from our working application:
  1. **Scheduled Consolidated Drops:** Pool demand across a drop window (e.g., 9:00 PM) so pooled delivery drops from `₹49` toward `₹12` as more students join.
  2. **Budget Mode (`₹50–₹500`):** Filters dishes strictly on **final payable price** (item + delivery + packaging), ending checkout sticker shock.
  3. **WalkSync:** Replaces blind waiting with an exact hostel departure time calibrated to 650 m walking pace.
  4. **Buddy Pickup Pass:** Single-use cryptographic QR authorization (`CD-PASS`) when a friend is already walking to Main Gate.
- **Differentiation line:** Contrast explicitly with conventional WhatsApp/friend group orders — **no shared cart, no restaurant lock-in among friends, and no manual UPI splitting.** Coordination shifts cleanly to Swiggy's batching layer.

---

## Slide 3 — Connected Delivery Experience (`~55s`)
**Headline:** *End-to-end orchestration from checkout to Main Gate QR scan.*
- **What to say:** Trace the 7-stage live state pipeline across our three connected UIs (using the actual Student, Rider, and Operations screenshots on the slide):
  - Student places an individual order -> Restaurant prepares batch -> Consolidation Engine groups compatible orders (`maxCapacity = 8`, DB-locked) -> Rider accepts batch (`/rider`) -> WalkSync calculates `8:49 PM` departure (`9:00 PM` ETA minus `9 min` walk + `2 min` buffer).
  - Emphasize the `+5 minute` rider delay loop: when the rider updates ETA in `/rider`, WalkSync instantly recalculates departure to **`8:54 PM`**, and stops contradictory prompts once the student marks `Walking / At Gate`. Single-use QR verification closes the loop and updates Operations `/operations` metrics live.

---

## Slide 4 — Business Impact & Unit Economics (`~60s`)
**Headline:** *Modelled savings: 68% fewer trips while keeping students affordable.*
- **What to say:** Walk cleanly through the **illustrative 40-order / ₹6,000 GOV scenario**:
  - **Baseline:** `25` solo trips at `₹50/trip` = **`₹1,250`** fulfilment cost.
  - **CampusDrop:** Consolidated into `8` trips at a higher rider payout of **`₹80/trip`** plus **`₹80`** extra handling = **`₹720`** fulfilment cost (`₹530` gross operational savings).
  - Apply **`₹400`** in platform-funded student discounts (`₹10/order`), totaling **`₹1,120`** modelled cost -> leaving **`+₹130` net operational benefit** (before commission revenue!).
- **Analytical rigor callouts:**
  - Explicitly state **GOV (`₹6,000`) is NOT Swiggy revenue**.
  - Quote break-even sensitivity: operational break-even discount is **`₹13.25/order`** in this 100%-platform-funded case.
  - Explain the 3 physical drivers: **Restaurant compatibility** (incompatible multi-kitchen splits reduce density), **Rider capacity** (`5` vs `8` orders/bag changes trip count from `8` to `5`), and **Demand density** (too few students pushes net operational impact negative — as modeled honestly in our live simulator).

---

## Slide 5 — 4-Week Pilot & Scalability (`~50s`)
**Headline:** *Validating on 100 BIT Deoghar students before Tier-2 replication.*
- **What to say:** Present a grounded, low-burn 4-week pilot design:
  - **Scope:** `100` active hostel students, `3` local restaurant partners, `1` Main Gate pickup zone, `1` evening dinner window (`9:00 PM`).
  - **Execution & Guardrails:** Week 1 (5-day demand survey + campus gate SOP + thermal packaging check), Week 2 (restaurant staging + rider payout parity), Week 3–4 (live drop testing + target tracking). Show estimated pilot cost breakdown (`₹15,000–₹20,000` capped subsidy + thermal bags + printed gate signage).
  - **Mitigation & Targets:** Explicitly address **low-participation fallback** (merge nearby corridor kitchens or revert to regular fees), **pickup congestion** (Buddy consolidation + `Pkg #1–#8` bay lanes + 1-second QR), and present **pilot targets** cleanly: **`20%` gate wait reduction**, **`15%` fulfilment cost/order reduction**, **`95%` clean handovers** — paving replication to residential campuses across India.
