import assert from "node:assert/strict";
import { prisma } from "../src/lib/prisma";
import {
  groupOrdersIntoBatches,
  runOrderConsolidation,
  type ConsolidatableOrder,
} from "../src/lib/domain/consolidation-engine";
import {
  calculateWalkSync,
  calculateWalkSyncClockTimes,
} from "../src/lib/domain/campus-math";
import { calculateUnitEconomics } from "../src/lib/domain/unit-economics";
import { seedCampusDropDatabase } from "../src/lib/domain/seed-service";

async function runPhase3Tests() {
  console.log("Running CampusDrop Phase 3 Automated Test Suite...");

  // ---------------------------------------------------------------------------
  // 1. Order Consolidation & Rider Capacity (20 compatible orders @ cap 8 => 8, 8, 4)
  // ---------------------------------------------------------------------------
  const twentyOrders: ConsolidatableOrder[] = Array.from(
    { length: 20 },
    (_, i) => ({
      id: `ord-${i + 1}`,
      orderCode: `CD-T-${i + 1}`,
      campusId: "BIT-DEOGHAR",
      pickupLocation: "BIT Main Gate Pickup Hub",
      dropSlotId: "slot-9pm",
      primaryRestaurantId: "rest-spice",
      restaurantName: "Deoghar Spice Kitchen",
      restaurantIsOpen: true,
      status: "PLACED",
      alreadyBatched: false,
    })
  );
  const batches20 = groupOrdersIntoBatches(twentyOrders, 8);
  assert.equal(batches20.length, 3, "20 orders @ cap 8 must produce 3 batches");
  assert.deepEqual(
    batches20.map((b) => b.orders.length),
    [8, 8, 4],
    "Batches must split 8, 8, 4"
  );

  // ---------------------------------------------------------------------------
  // 2. Incompatible Order Separation & 3. Duplicate Batch Prevention
  // ---------------------------------------------------------------------------
  const mixedOrders: ConsolidatableOrder[] = [
    ...twentyOrders.slice(0, 2),
    {
      id: "ord-diff-rest",
      orderCode: "CD-DIFF-R",
      campusId: "BIT-DEOGHAR",
      pickupLocation: "BIT Main Gate Pickup Hub",
      dropSlotId: "slot-9pm",
      primaryRestaurantId: "rest-biryani",
      restaurantName: "Baithak Biryani",
      restaurantIsOpen: true,
      status: "PLACED",
      alreadyBatched: false,
    },
    {
      id: "ord-diff-slot",
      orderCode: "CD-DIFF-S",
      campusId: "BIT-DEOGHAR",
      pickupLocation: "BIT Main Gate Pickup Hub",
      dropSlotId: "slot-1030pm",
      primaryRestaurantId: "rest-spice",
      restaurantName: "Deoghar Spice Kitchen",
      restaurantIsOpen: true,
      status: "PLACED",
      alreadyBatched: false,
    },
    {
      id: "ord-closed-rest",
      orderCode: "CD-CLOSED",
      campusId: "BIT-DEOGHAR",
      pickupLocation: "BIT Main Gate Pickup Hub",
      dropSlotId: "slot-9pm",
      primaryRestaurantId: "rest-closed",
      restaurantName: "Closed Kitchen",
      restaurantIsOpen: false,
      status: "PLACED",
      alreadyBatched: false,
    },
    {
      id: "ord-already-batched",
      orderCode: "CD-DUP",
      campusId: "BIT-DEOGHAR",
      pickupLocation: "BIT Main Gate Pickup Hub",
      dropSlotId: "slot-9pm",
      primaryRestaurantId: "rest-spice",
      restaurantName: "Deoghar Spice Kitchen",
      restaurantIsOpen: true,
      status: "PLACED",
      alreadyBatched: true,
    },
    // Duplicate ID in input array
    twentyOrders[0],
  ];
  const mixedPlan = groupOrdersIntoBatches(mixedOrders, 8);
  assert.equal(mixedPlan.length, 3, "Must create 3 separated batches, excluding closed/batched/duplicate");
  const allAssignedIds = mixedPlan.flatMap((b) => b.orders.map((o) => o.id));
  assert.equal(
    new Set(allAssignedIds).size,
    allAssignedIds.length,
    "No order may be assigned to multiple batches"
  );
  assert.ok(!allAssignedIds.includes("ord-closed-rest"));
  assert.ok(!allAssignedIds.includes("ord-already-batched"));

  // ---------------------------------------------------------------------------
  // 4. WalkSync Calculation & 5-minute Delay Synchronization
  // ---------------------------------------------------------------------------
  const clockOnTime = calculateWalkSyncClockTimes(21, 0, 9, 2, 0);
  assert.equal(clockOnTime.riderEtaClock, "9:00 PM");
  assert.equal(clockOnTime.departureClock, "8:49 PM");

  const clockDelayed = calculateWalkSyncClockTimes(21, 0, 9, 2, 5);
  assert.equal(clockDelayed.riderEtaClock, "9:05 PM");
  assert.equal(clockDelayed.departureClock, "8:54 PM");

  const walkPlan = calculateWalkSync(20, 5, 9, 2);
  assert.equal(walkPlan.effectiveEtaMins, 25);
  assert.equal(walkPlan.departureInMins, 14);

  // ---------------------------------------------------------------------------
  // 5. Financial Calculations & Negative Unit Economics
  // ---------------------------------------------------------------------------
  const viable = calculateUnitEconomics({
    participatingStudents: 24,
    averageOrderValue: 165,
    baselineDeliveryTrips: 24,
    riderBatchCapacity: 8,
    compatibleGroupsCount: 1,
    baselineCostPerTrip: 48,
    consolidatedCostPerTrip: 65,
    additionalHandlingCost: 90,
    studentDiscountPerOrder: 15,
    platformShareOfDiscountPct: 40,
    illustrativeCommissionPct: 18,
  });
  assert.equal(viable.grossOrderValue, 3960);
  assert.equal(viable.consolidatedTrips, 3);
  assert.equal(viable.tripsAvoided, 21);
  assert.equal(viable.baselineFulfilmentCost, 1152);
  assert.equal(viable.consolidatedFulfilmentCost, 285);
  assert.equal(viable.estimatedOperationalSavings, 867);
  assert.equal(viable.platformFundedDiscounts, 144);
  assert.equal(viable.restaurantFundedDiscounts, 216);
  assert.equal(viable.netOperationalImpact, 723);
  assert.equal(viable.isOperationallyViable, true);

  const negative = calculateUnitEconomics({
    participatingStudents: 10,
    averageOrderValue: 120,
    baselineDeliveryTrips: 10,
    riderBatchCapacity: 4,
    compatibleGroupsCount: 3,
    baselineCostPerTrip: 40,
    consolidatedCostPerTrip: 85,
    additionalHandlingCost: 220,
    studentDiscountPerOrder: 35,
    platformShareOfDiscountPct: 80,
    illustrativeCommissionPct: 10,
  });
  assert.ok(negative.netOperationalImpact < 0, "Must allow honest negative net operational impact");
  assert.equal(negative.isOperationallyViable, false);

  // ---------------------------------------------------------------------------
  // 6. Idempotent DB Consolidation + Demo Reset preserves custom orders
  // ---------------------------------------------------------------------------
  await seedCampusDropDatabase({ reset: true });
  const idem = await runOrderConsolidation({ maxCapacity: 8 });
  assert.equal(idem.idempotentNoOp, true, "Repeated consolidation must be idempotent");

  // Create a custom non-demo order and verify RESET_DEMO_ONLY preserves it
  const slot = await prisma.dropSlot.findFirstOrThrow({ where: { code: "DROP-2100" } });
  const menu = await prisma.menuItem.findFirstOrThrow();
  await prisma.studentOrder.create({
    data: {
      orderCode: "CD-CUSTOM-KEEP",
      studentName: "Custom User",
      studentRollNo: "BTECH/60999/23",
      hostelName: "Hostel 1 (Boys)",
      primaryRestaurantId: menu.restaurantId,
      dropSlotId: slot.id,
      itemsTotal: menu.dropPrice,
      regularTotal: menu.regularPrice,
      regularDelivery: 49,
      pooledDelivery: 12,
      packagingFee: 5,
      finalPayable: menu.dropPrice + 17,
      totalSavings: 50,
      status: "PLACED",
      readinessStatus: "PREPARING",
      isDemoOrder: false,
      items: {
        create: [
          {
            menuItemId: menu.id,
            quantity: 1,
            unitPrice: menu.dropPrice,
            regularPrice: menu.regularPrice,
          },
        ],
      },
    },
  });

  await seedCampusDropDatabase({ demoOnlyReset: true });
  const kept = await prisma.studentOrder.findUnique({
    where: { orderCode: "CD-CUSTOM-KEEP" },
  });
  assert.ok(kept !== null, "demoOnlyReset must preserve non-demo user orders");

  // Clean up test order & restore clean seed
  await seedCampusDropDatabase({ reset: true });

  console.log("UNIT_AND_DB_TESTS_PASSED");
}

runPhase3Tests()
  .catch((err) => {
    console.error("Test failure:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
