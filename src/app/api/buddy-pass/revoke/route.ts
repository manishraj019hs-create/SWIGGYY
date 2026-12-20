import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitCampusEvent } from "@/lib/realtime/event-bus";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { passId?: string; orderId?: string };
    if (!body.passId && !body.orderId) {
      return NextResponse.json(
        { error: "Pass ID or Order ID is required." },
        { status: 400 }
      );
    }

    const pass = body.passId
      ? await prisma.buddyPass.findUnique({ where: { id: body.passId } })
      : await prisma.buddyPass.findUnique({ where: { orderId: body.orderId } });

    if (!pass) {
      return NextResponse.json({ error: "Pass not found." }, { status: 404 });
    }

    if (pass.status === "REDEEMED") {
      return NextResponse.json(
        { error: "Cannot revoke an already redeemed pass." },
        { status: 409 }
      );
    }

    await prisma.$transaction([
      prisma.buddyPass.delete({ where: { id: pass.id } }),
      prisma.studentOrder.update({
        where: { id: pass.orderId },
        data: { pickupMode: "SELF" },
      }),
    ]);

    emitCampusEvent("READINESS_UPDATED", { passId: pass.id });
    return NextResponse.json({
      message: "Buddy authorization revoked. Reverted to Self Pickup.",
    });
  } catch (error) {
    console.error("POST /api/buddy-pass/revoke error:", error);
    return NextResponse.json(
      { error: "Failed to revoke buddy pass." },
      { status: 500 }
    );
  }
}
