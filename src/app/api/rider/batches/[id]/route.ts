import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitCampusEvent } from "@/lib/realtime/event-bus";

type RiderAction =
  | "ACCEPT_BATCH"
  | "CONFIRM_PICKUP"
  | "START_DELIVERY"
  | "REPORT_DELAY"
  | "ARRIVE_AT_CAMPUS"
  | "COMPLETE_BATCH";

const VALID_TRANSITIONS: Record<string, string[]> = {
  ACCEPT_BATCH: ["PENDING"],
  CONFIRM_PICKUP: ["PENDING", "ACCEPTED"],
  START_DELIVERY: ["ACCEPTED", "PICKED_UP"],
  REPORT_DELAY: ["PENDING", "ACCEPTED", "PICKED_UP", "EN_ROUTE"],
  ARRIVE_AT_CAMPUS: ["PICKED_UP", "EN_ROUTE"],
  COMPLETE_BATCH: ["AT_GATE", "EN_ROUTE"],
};

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      action: RiderAction;
      delayMinutes?: number;
      riderId?: string;
    };

    const batch = await prisma.deliveryBatch.findUnique({
      where: { id },
      include: {
        orders: { include: { order: true } },
        dropSlot: true,
        rider: true,
      },
    });

    if (!batch) {
      return NextResponse.json({ error: "Batch not found." }, { status: 404 });
    }

    const allowedFrom = VALID_TRANSITIONS[body.action];
    if (!allowedFrom) {
      return NextResponse.json({ error: "Invalid rider action." }, { status: 400 });
    }
    if (!allowedFrom.includes(batch.status)) {
      return NextResponse.json(
        {
          error: `Cannot perform ${body.action} while batch is ${batch.status}.`,
        },
        { status: 409 }
      );
    }

    const orderIds = batch.orders.map((o) => o.orderId);
    const now = new Date();

    const updatedBatch = await prisma.$transaction(async (tx) => {
      if (body.action === "ACCEPT_BATCH") {
        if (batch.riderId) {
          await tx.deliveryPartner.update({
            where: { id: batch.riderId },
            data: { status: "ON_DELIVERY" },
          });
        }
        await tx.deliveryEvent.create({
          data: {
            batchId: batch.id,
            eventType: "ACCEPTED",
            message: `Rider ${batch.rider?.name ?? "Assigned Partner"} accepted ${batch.batchCode}.`,
          },
        });
        return tx.deliveryBatch.update({
          where: { id: batch.id },
          data: { status: "ACCEPTED" },
        });
      }

      if (body.action === "CONFIRM_PICKUP") {
        await tx.studentOrder.updateMany({
          where: { id: { in: orderIds }, status: { not: "COLLECTED" } },
          data: { status: "CONSOLIDATED" },
        });
        await tx.deliveryEvent.create({
          data: {
            batchId: batch.id,
            eventType: "PICKED_UP",
            message: `Confirmed pickup of ${batch.orderCount} consolidated bags from ${batch.restaurantName}.`,
          },
        });
        return tx.deliveryBatch.update({
          where: { id: batch.id },
          data: { status: "PICKED_UP" },
        });
      }

      if (body.action === "START_DELIVERY") {
        const etaMins = Math.max(8, batch.etaMinutes);
        await tx.studentOrder.updateMany({
          where: { id: { in: orderIds }, status: { not: "COLLECTED" } },
          data: { status: "DISPATCHED" },
        });
        await tx.dropSlot.update({
          where: { id: batch.dropSlotId },
          data: { status: "DISPATCHED", etaMinutesFromNow: etaMins },
        });
        await tx.deliveryEvent.create({
          data: {
            batchId: batch.id,
            eventType: "DISPATCHED",
            message: `Dispatched ${batch.batchCode} toward ${batch.pickupLocation}. ETA ${etaMins} min.`,
          },
        });
        return tx.deliveryBatch.update({
          where: { id: batch.id },
          data: {
            status: "EN_ROUTE",
            departureAt: now,
            estimatedArrivalAt: new Date(
              now.getTime() + (etaMins + batch.delayMinutes) * 60 * 1000
            ),
          },
        });
      }

      if (body.action === "REPORT_DELAY") {
        const delayMins = Math.max(0, Math.min(30, body.delayMinutes ?? 5));
        await tx.dropSlot.update({
          where: { id: batch.dropSlotId },
          data: { riderDelayMinutes: delayMins },
        });
        await tx.deliveryEvent.create({
          data: {
            batchId: batch.id,
            eventType: "DELAY_REPORTED",
            deltaMinutes: delayMins,
            message:
              delayMins > 0
                ? `Rider reported +${delayMins} min traffic delay. WalkSync departure recalculated.`
                : "Rider cleared delay — back on scheduled ETA.",
          },
        });
        return tx.deliveryBatch.update({
          where: { id: batch.id },
          data: {
            delayMinutes: delayMins,
            estimatedArrivalAt: new Date(
              now.getTime() + (batch.etaMinutes + delayMins) * 60 * 1000
            ),
          },
        });
      }

      if (body.action === "ARRIVE_AT_CAMPUS") {
        await tx.studentOrder.updateMany({
          where: { id: { in: orderIds }, status: { not: "COLLECTED" } },
          data: { status: "AT_GATE" },
        });
        await tx.dropSlot.update({
          where: { id: batch.dropSlotId },
          data: {
            status: "AT_GATE",
            etaMinutesFromNow: 0,
            riderDelayMinutes: 0,
          },
        });
        await tx.deliveryEvent.create({
          data: {
            batchId: batch.id,
            eventType: "ARRIVED_GATE",
            message: `Rider arrived at ${batch.pickupLocation}. Ready for QR collection.`,
          },
        });
        return tx.deliveryBatch.update({
          where: { id: batch.id },
          data: {
            status: "AT_GATE",
            etaMinutes: 0,
            delayMinutes: 0,
            actualArrivalAt: now,
          },
        });
      }

      // COMPLETE_BATCH
      if (batch.riderId) {
        await tx.deliveryPartner.update({
          where: { id: batch.riderId },
          data: {
            status: "AVAILABLE",
            completedBatches: { increment: 1 },
          },
        });
      }
      await tx.dropSlot.update({
        where: { id: batch.dropSlotId },
        data: { status: "COMPLETED" },
      });
      await tx.deliveryEvent.create({
        data: {
          batchId: batch.id,
          eventType: "COMPLETED",
          message: `Completed ${batch.batchCode} handoff at ${batch.pickupLocation}.`,
        },
      });
      return tx.deliveryBatch.update({
        where: { id: batch.id },
        data: { status: "COMPLETED", completedAt: now },
      });
    });

    emitCampusEvent(
      body.action === "REPORT_DELAY" ? "ETA_DELAYED" : "BATCH_UPDATED",
      {
        batchId: updatedBatch.id,
        action: body.action,
        delayMinutes: updatedBatch.delayMinutes,
      }
    );

    return NextResponse.json({ batch: updatedBatch });
  } catch (error) {
    console.error("PATCH /api/rider/batches/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update delivery batch." },
      { status: 500 }
    );
  }
}
