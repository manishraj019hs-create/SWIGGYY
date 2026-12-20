import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CAMPUS_CONTEXT, ORDER_STAGES } from "@/lib/domain/campus-math";
import { emitCampusEvent } from "@/lib/realtime/event-bus";

const VALID_READINESS = [
  "PREPARING",
  "LEAVING_HOSTEL",
  "WALKING",
  "AT_GATE",
  "BUDDY_COLLECTING",
  "COLLECTED",
] as const;

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      status?: string;
      readinessStatus?: string;
      walkingMins?: number;
      pickupMode?: "SELF" | "BUDDY";
      walkStarted?: boolean;
    };

    const existing = await prisma.studentOrder.findUnique({
      where: { id },
      include: { dropSlot: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};

    if (body.status) {
      if (!ORDER_STAGES.some((stage) => stage.key === body.status)) {
        return NextResponse.json(
          { error: "Invalid order lifecycle status." },
          { status: 400 }
        );
      }
      if (existing.status === "COLLECTED" && body.status !== "COLLECTED") {
        return NextResponse.json(
          { error: "Cannot revert an already collected order." },
          { status: 409 }
        );
      }
      updateData.status = body.status;
      if (body.status === "COLLECTED") {
        updateData.collectedAt = new Date();
        updateData.readinessStatus = "COLLECTED";
      }
    }

    if (body.readinessStatus) {
      if (
        !VALID_READINESS.includes(
          body.readinessStatus as (typeof VALID_READINESS)[number]
        )
      ) {
        return NextResponse.json(
          { error: "Invalid student readiness status." },
          { status: 400 }
        );
      }
      updateData.readinessStatus = body.readinessStatus;
      if (
        (body.readinessStatus === "LEAVING_HOSTEL" ||
          body.readinessStatus === "WALKING") &&
        !existing.walkStartedAt
      ) {
        updateData.walkStartedAt = new Date();
      }
      if (body.readinessStatus === "BUDDY_COLLECTING") {
        updateData.pickupMode = "BUDDY";
      }
    }

    if (typeof body.walkingMins === "number") {
      updateData.walkingMins = Math.max(
        CAMPUS_CONTEXT.minWalkingMins,
        Math.min(CAMPUS_CONTEXT.maxWalkingMins, Math.round(body.walkingMins))
      );
    }

    if (body.pickupMode === "SELF" || body.pickupMode === "BUDDY") {
      updateData.pickupMode = body.pickupMode;
    }

    if (body.walkStarted) {
      updateData.walkStartedAt = new Date();
      if (!body.readinessStatus) {
        updateData.readinessStatus = "WALKING";
      }
    }

    const updated = await prisma.studentOrder.update({
      where: { id },
      data: updateData,
      include: {
        dropSlot: true,
        buddyPass: true,
        batchAssignment: { include: { batch: true } },
        items: { include: { menuItem: { include: { restaurant: true } } } },
      },
    });

    emitCampusEvent("READINESS_UPDATED", {
      orderId: updated.id,
      orderCode: updated.orderCode,
      readinessStatus: updated.readinessStatus,
    });

    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
