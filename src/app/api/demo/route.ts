import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ORDER_STAGES } from "@/lib/domain/campus-math";
import { seedCampusDropDatabase } from "@/lib/domain/seed-service";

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
      action: "RESET" | "ADVANCE_STAGE" | "SET_STAGE" | "DELAY_RIDER";
      orderId?: string;
      stage?: string;
      delayMinutes?: number;
    };

    if (body.action === "RESET") {
      await seedCampusDropDatabase({ reset: true });
      return NextResponse.json({
        message: "Deterministic BIT Deoghar demo state restored.",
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
      const delay = Math.max(0, Math.min(25, body.delayMinutes ?? 6));
      await prisma.dropSlot.update({
        where: { id: targetOrder.dropSlotId },
        data: { riderDelayMinutes: delay },
      });
      return NextResponse.json({
        message:
          delay > 0
            ? `Simulated +${delay} min rider delay applied. WalkSync recalculated.`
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
