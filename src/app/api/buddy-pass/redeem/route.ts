import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitCampusEvent } from "@/lib/realtime/event-bus";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { token: string };

    if (!body.token) {
      return NextResponse.json(
        { error: "Pickup pass token is required." },
        { status: 400 }
      );
    }

    const pass = await prisma.buddyPass.findUnique({
      where: { token: body.token },
      include: { order: true },
    });

    if (!pass) {
      return NextResponse.json(
        { error: "Buddy pass not found." },
        { status: 404 }
      );
    }

    if (pass.status === "REDEEMED") {
      return NextResponse.json(
        {
          error:
            "Single-use pass already redeemed! Reuse blocked for campus security.",
          buddyPass: pass,
        },
        { status: 409 }
      );
    }

    if (pass.expiresAt < new Date()) {
      await prisma.buddyPass.update({
        where: { id: pass.id },
        data: { status: "EXPIRED" },
      });
      return NextResponse.json(
        { error: "Buddy pass has expired." },
        { status: 410 }
      );
    }

    const now = new Date();
    const result = await prisma.$transaction(async (tx) => {
      const updatedPass = await tx.buddyPass.update({
        where: { id: pass.id },
        data: {
          status: "REDEEMED",
          redeemedAt: now,
          redeemedBy: `${pass.buddyName} (${pass.buddyRollNo})`,
        },
      });

      const updatedOrder = await tx.studentOrder.update({
        where: { id: pass.orderId },
        data: {
          status: "COLLECTED",
          collectedAt: now,
        },
        include: {
          dropSlot: true,
          buddyPass: true,
          items: { include: { menuItem: { include: { restaurant: true } } } },
        },
      });

      return { buddyPass: updatedPass, order: updatedOrder };
    });

    emitCampusEvent("QR_VERIFIED", { token: body.token });
    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/buddy-pass/redeem error:", error);
    return NextResponse.json(
      { error: "Failed to redeem buddy pass." },
      { status: 500 }
    );
  }
}
