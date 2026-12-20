import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CAMPUS_CONTEXT, ORDER_STAGES } from "@/lib/domain/campus-math";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      status?: string;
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

    if (
      body.status &&
      ORDER_STAGES.some((stage) => stage.key === body.status)
    ) {
      updateData.status = body.status;
      if (body.status === "COLLECTED") {
        updateData.collectedAt = new Date();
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
    }

    const updated = await prisma.studentOrder.update({
      where: { id },
      data: updateData,
      include: {
        dropSlot: true,
        buddyPass: true,
        items: { include: { menuItem: { include: { restaurant: true } } } },
      },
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
