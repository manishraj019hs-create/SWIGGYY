import { prisma } from "@/lib/prisma";

export interface ConsolidatableOrder {
  id: string;
  orderCode: string;
  campusId: string;
  pickupLocation: string;
  dropSlotId: string;
  primaryRestaurantId: string;
  restaurantName: string;
  restaurantIsOpen: boolean;
  status: string;
  alreadyBatched: boolean;
  isDemoOrder?: boolean;
}

export interface BatchGroupPlan {
  compatibilityKey: string;
  campusId: string;
  pickupLocation: string;
  dropSlotId: string;
  restaurantId: string;
  restaurantName: string;
  chunkIndex: number;
  capacity: number;
  orders: ConsolidatableOrder[];
}

/**
 * Pure deterministic consolidation grouping engine.
 * Groups only compatible unassigned orders (same campus, pickup hub, delivery window,
 * and participating open restaurant), and splits each compatible group into batches
 * bounded by `maxCapacity` (e.g., 20 compatible orders @ cap 8 => 8, 8, 4).
 */
export function groupOrdersIntoBatches(
  orders: ConsolidatableOrder[],
  maxCapacity = 8
): BatchGroupPlan[] {
  const safeCap = Math.max(1, Math.floor(maxCapacity));
  const seenOrderIds = new Set<string>();
  const groups = new Map<string, ConsolidatableOrder[]>();

  for (const order of orders) {
    if (seenOrderIds.has(order.id)) continue;
    if (order.alreadyBatched) continue;
    if (!order.restaurantIsOpen) continue;
    if (order.status === "COLLECTED") continue;

    seenOrderIds.add(order.id);
    const key = `${order.campusId}::${order.pickupLocation}::${order.dropSlotId}::${order.primaryRestaurantId}`;
    const bucket = groups.get(key) ?? [];
    bucket.push(order);
    groups.set(key, bucket);
  }

  const plannedBatches: BatchGroupPlan[] = [];

  for (const [key, bucket] of groups.entries()) {
    for (let i = 0; i < bucket.length; i += safeCap) {
      const slice = bucket.slice(i, i + safeCap);
      const first = slice[0];
      plannedBatches.push({
        compatibilityKey: key,
        campusId: first.campusId,
        pickupLocation: first.pickupLocation,
        dropSlotId: first.dropSlotId,
        restaurantId: first.primaryRestaurantId,
        restaurantName: first.restaurantName,
        chunkIndex: Math.floor(i / safeCap) + 1,
        capacity: safeCap,
        orders: slice,
      });
    }
  }

  return plannedBatches;
}

/**
 * Idempotent & concurrency-safe SQLite consolidation runner.
 * Enforces unique order assignment via DeliveryBatchOrder.orderId @unique constraint.
 */
export async function runOrderConsolidation(options?: {
  dropSlotId?: string;
  maxCapacity?: number;
  assignRider?: boolean;
}) {
  const maxCapacity = Math.max(1, Math.min(20, options?.maxCapacity ?? 8));
  const assignRider = options?.assignRider ?? true;

  return prisma.$transaction(async (tx) => {
    const rawOrders = await tx.studentOrder.findMany({
      where: {
        ...(options?.dropSlotId ? { dropSlotId: options.dropSlotId } : {}),
        status: { not: "COLLECTED" },
        batchAssignment: null,
      },
      include: {
        items: {
          include: {
            menuItem: {
              include: { restaurant: true },
            },
          },
        },
        dropSlot: true,
      },
      orderBy: { createdAt: "asc" },
    });

    const eligible: ConsolidatableOrder[] = rawOrders
      .filter((o) => o.items.length > 0)
      .map((o) => {
        const primaryRestaurant = o.items[0].menuItem.restaurant;
        return {
          id: o.id,
          orderCode: o.orderCode,
          campusId: o.campusId,
          pickupLocation: o.pickupLocation,
          dropSlotId: o.dropSlotId,
          primaryRestaurantId: o.primaryRestaurantId ?? primaryRestaurant.id,
          restaurantName: primaryRestaurant.name,
          restaurantIsOpen: primaryRestaurant.isOpen,
          status: o.status,
          alreadyBatched: false,
          isDemoOrder: o.isDemoOrder,
        };
      });

    const plans = groupOrdersIntoBatches(eligible, maxCapacity);

    if (plans.length === 0) {
      const existingCount = await tx.deliveryBatch.count();
      return {
        createdBatches: [],
        existingCount,
        idempotentNoOp: true,
        message:
          "All compatible eligible orders are already consolidated into batches.",
      };
    }

    const riders = assignRider
      ? await tx.deliveryPartner.findMany({
          where: { status: { in: ["AVAILABLE", "ON_DELIVERY"] } },
          orderBy: { code: "asc" },
        })
      : [];

    const existingBatchTotal = await tx.deliveryBatch.count();
    const createdBatches = [];

    for (let idx = 0; idx < plans.length; idx++) {
      const plan = plans[idx];
      const slot = await tx.dropSlot.findUnique({
        where: { id: plan.dropSlotId },
      });
      const rider =
        riders.length > 0 ? riders[(existingBatchTotal + idx) % riders.length] : null;
      const batchNumber = existingBatchTotal + idx + 1;
      const batchCode = `BATCH-${slot?.code.replace("DROP-", "") ?? "CAMPUS"}-${String(
        batchNumber
      ).padStart(2, "0")}`;

      const etaMins = slot?.etaMinutesFromNow ?? 24;
      const delayMins = slot?.riderDelayMinutes ?? 0;

      const batch = await tx.deliveryBatch.create({
        data: {
          batchCode,
          campusId: plan.campusId,
          pickupLocation: plan.pickupLocation,
          restaurantId: plan.restaurantId,
          restaurantName: plan.restaurantName,
          dropSlotId: plan.dropSlotId,
          riderId: rider?.id ?? null,
          orderCount: plan.orders.length,
          capacity: plan.capacity,
          status: "PENDING",
          etaMinutes: etaMins,
          delayMinutes: delayMins,
          estimatedArrivalAt: new Date(
            Date.now() + (etaMins + delayMins) * 60 * 1000
          ),
          isDemoBatch: plan.orders.some((o) => o.isDemoOrder),
          isSimulated: true,
          orders: {
            create: plan.orders.map((o, pkgIdx) => ({
              orderId: o.id,
              packageNumber: pkgIdx + 1,
            })),
          },
          events: {
            create: [
              {
                eventType: "CONSOLIDATED",
                message: `Consolidated ${plan.orders.length} compatible orders from ${plan.restaurantName} (cap ${plan.capacity}).`,
                deltaMinutes: 0,
              },
              ...(rider
                ? [
                    {
                      eventType: "RIDER_ASSIGNED",
                      message: `Assigned simulated partner ${rider.name} (${rider.vehicleNumber}).`,
                      deltaMinutes: 0,
                    },
                  ]
                : []),
            ],
          },
        },
        include: {
          rider: true,
          dropSlot: true,
          orders: { include: { order: true } },
        },
      });

      await tx.studentOrder.updateMany({
        where: {
          id: { in: plan.orders.map((o) => o.id) },
          status: { in: ["PLACED", "PREPARING"] },
        },
        data: { status: "CONSOLIDATED" },
      });

      createdBatches.push(batch);
    }

    return {
      createdBatches,
      existingCount: existingBatchTotal + createdBatches.length,
      idempotentNoOp: false,
      message: `Created ${createdBatches.length} rider batch(es) across ${eligible.length} compatible orders.`,
    };
  });
}
