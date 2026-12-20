import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ORDER_STAGES } from "@/lib/domain/campus-math";
import { seedCampusDropDatabase } from "@/lib/domain/seed-service";
import { runOrderConsolidation } from "@/lib/domain/consolidation-engine";
import { emitCampusEvent } from "@/lib/realtime/event-bus";

const STAGE_ETA_MAP: Record<string, number> = {
  PLACED: 36,
  PREPARING: 28,
  CONSOLIDATED: 20,
  DISPATCHED: 10,
  AT_GATE: 0,
  COLLECTED: 0,
};

const SLOT_STATUS_MAP: Record<string, string> = {
  PLACED: "OPEN",
  PREPARING: "OPEN",
  CONSOLIDATED: "CONSOLIDATING",
  DISPATCHED: "DISPATCHED",
  AT_GATE: "AT_GATE",
  COLLECTED: "COMPLETED",
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action:
        | "RESET"
        | "RESET_DEMO_ONLY"
        | "LOAD_SAMPLE_SCENARIO"
        | "CONSOLIDATE"
        | "ASSIGN_RIDER"
        | "ADVANCE_STAGE"
        | "SET_STAGE"
        | "DELAY_RIDER";
      orderId?: string;
      stage?: string;
      delayMinutes?: number;
      maxCapacity?: number;
    };

    if (body.action === "RESET") {
      await seedCampusDropDatabase({ reset: true });
      emitCampusEvent("DEMO_RESET", { mode: "FULL" });
      return NextResponse.json({
        message: "Deterministic BIT Deoghar demo state restored.",
      });
    }

    if (body.action === "RESET_DEMO_ONLY") {
      await seedCampusDropDatabase({ demoOnlyReset: true });
      emitCampusEvent("DEMO_RESET", { mode: "DEMO_ONLY" });
      return NextResponse.json({
        message: "Demo records reset (your custom session orders preserved).",
      });
    }

    if (body.action === "LOAD_SAMPLE_SCENARIO") {
      await seedCampusDropDatabase({ reset: true });
      const slot = await prisma.dropSlot.findFirst({
        where: { code: "DROP-2100" },
      });
      const menu = await prisma.menuItem.findFirst({
        where: { slug: "hyderabadi-chicken-dum-biryani" },
      });
      if (slot && menu) {
        // Add 3 unassigned compatible demo orders ready for consolidation demo
        for (let i = 1; i <= 3; i++) {
          const code = `CD-SMPL-${i}`;
          const exists = await prisma.studentOrder.findUnique({
            where: { orderCode: code },
          });
          if (!exists) {
            await prisma.studentOrder.create({
              data: {
                orderCode: code,
                studentName: `Demo Student ${i}`,
                studentRollNo: `BTECH/6010${i}/23`,
                hostelName: i % 2 === 0 ? "Girls Hostel" : "Hostel 1 (Boys)",
                campusId: "BIT-DEOGHAR",
                pickupLocation: "BIT Main Gate Pickup Hub",
                primaryRestaurantId: menu.restaurantId,
                dropSlotId: slot.id,
                itemsTotal: menu.dropPrice,
                regularTotal: menu.regularPrice,
                regularDelivery: 49,
                pooledDelivery: 12,
                packagingFee: 5,
                finalPayable: menu.dropPrice + 17,
                totalSavings: menu.regularPrice - menu.dropPrice + 37,
                pickupMode: "SELF",
                status: "PLACED",
                readinessStatus: "PREPARING",
                walkingMins: 9,
                walkDistanceM: 650,
                paymentSimulated: true,
                isDemoOrder: true,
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
          }
        }
      }
      emitCampusEvent("ORDER_CREATED", { sampleScenario: true });
      return NextResponse.json({
        message:
          "Sample scenario loaded: 3 new compatible orders ready for consolidation.",
      });
    }

    if (body.action === "CONSOLIDATE" || body.action === "ASSIGN_RIDER") {
      const result = await runOrderConsolidation({
        maxCapacity: body.maxCapacity ?? 8,
        assignRider: true,
      });
      emitCampusEvent("CONSOLIDATED", {
        createdCount: result.createdBatches.length,
      });
      return NextResponse.json({
        message: result.message,
        result,
      });
    }

    const targetOrder = body.orderId
      ? await prisma.studentOrder.findUnique({
          where: { id: body.orderId },
          include: { dropSlot: true },
        })
      : await prisma.studentOrder.findFirst({
          where: { status: { not: "COLLECTED" } },
          orderBy: { createdAt: "desc" },
          include: { dropSlot: true },
        });

    if (!targetOrder) {
      return NextResponse.json(
        { error: "No active demo order found. Reset demo to start." },
        { status: 404 }
      );
    }

    if (body.action === "DELAY_RIDER") {
      const delay = Math.max(0, Math.min(25, body.delayMinutes ?? 5));
      await prisma.$transaction([
        prisma.dropSlot.update({
          where: { id: targetOrder.dropSlotId },
          data: { riderDelayMinutes: delay },
        }),
        prisma.deliveryBatch.updateMany({
          where: {
            dropSlotId: targetOrder.dropSlotId,
            status: { not: "COMPLETED" },
          },
          data: { delayMinutes: delay },
        }),
      ]);
      emitCampusEvent("ETA_DELAYED", { delayMinutes: delay });
      return NextResponse.json({
        message:
          delay > 0
            ? `Simulated +${delay} min rider delay applied. WalkSync recalculated across Student & Ops views.`
            : "Rider delay cleared — back on scheduled ETA.",
        delayMinutes: delay,
      });
    }

    if (body.action === "ADVANCE_STAGE" || body.action === "SET_STAGE") {
      const currentIndex = ORDER_STAGES.findIndex(
        (s) => s.key === targetOrder.status
      );
      let nextStageKey = body.stage;

      if (body.action === "ADVANCE_STAGE") {
        const nextIdx = Math.min(ORDER_STAGES.length - 1, currentIndex + 1);
        nextStageKey = ORDER_STAGES[nextIdx].key;
      }

      if (
        !nextStageKey ||
        !ORDER_STAGES.some((s) => s.key === nextStageKey)
      ) {
        return NextResponse.json({ error: "Invalid stage." }, { status: 400 });
      }

      const nextEta = STAGE_ETA_MAP[nextStageKey] ?? 18;
      const nextSlotStatus = SLOT_STATUS_MAP[nextStageKey] ?? "OPEN";

      await prisma.$transaction([
        prisma.studentOrder.update({
          where: { id: targetOrder.id },
          data: {
            status: nextStageKey,
            readinessStatus:
              nextStageKey === "COLLECTED"
                ? "COLLECTED"
                : nextStageKey === "AT_GATE"
                ? "AT_GATE"
                : targetOrder.readinessStatus,
            collectedAt: nextStageKey === "COLLECTED" ? new Date() : null,
          },
        }),
        prisma.dropSlot.update({
          where: { id: targetOrder.dropSlotId },
          data: {
            etaMinutesFromNow: nextEta,
            status: nextSlotStatus,
            riderDelayMinutes:
              nextStageKey === "AT_GATE" || nextStageKey === "COLLECTED"
                ? 0
                : targetOrder.dropSlot.riderDelayMinutes,
          },
        }),
      ]);

      emitCampusEvent("BATCH_UPDATED", {
        orderCode: targetOrder.orderCode,
        stage: nextStageKey,
      });

      return NextResponse.json({
        message: `Order ${targetOrder.orderCode} moved to ${nextStageKey}.`,
        stage: nextStageKey,
      });
    }

    return NextResponse.json({ error: "Unknown demo action." }, { status: 400 });
  } catch (error) {
    console.error("POST /api/demo error:", error);
    return NextResponse.json(
      { error: "Demo action failed." },
      { status: 500 }
    );
  }
}
