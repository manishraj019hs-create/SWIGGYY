import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { emitCampusEvent } from "@/lib/realtime/event-bus";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      orderId: string;
      buddyName: string;
      buddyRollNo: string;
      buddyHostel: string;
    };

    if (!body.orderId || !body.buddyName?.trim() || !body.buddyRollNo?.trim()) {
      return NextResponse.json(
        { error: "Buddy name and BIT roll number are required." },
        { status: 400 }
      );
    }

    const order = await prisma.studentOrder.findUnique({
      where: { id: body.orderId },
      include: { buddyPass: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.status === "COLLECTED") {
      return NextResponse.json(
        { error: "Cannot issue a Buddy Pass for an already collected order." },
        { status: 409 }
      );
    }

    const token = `CD-PASS-${Math.floor(1000 + Math.random() * 9000)}`;
    const qrPayload = JSON.stringify({
      app: "CampusDrop",
      campus: "BIT Mesra Deoghar",
      orderCode: order.orderCode,
      token,
      buddy: `${body.buddyName.trim()} (${body.buddyRollNo.trim()})`,
      hostel: body.buddyHostel || "Hostel 1 (Boys)",
      singleUse: true,
      simulated: true,
    });

    const qrDataUrl = await QRCode.toDataURL(qrPayload, {
      width: 340,
      margin: 2,
      color: { dark: "#103E36", light: "#FAF9F5" },
    });

    const expiresAt = new Date(Date.now() + 3 * 60 * 60 * 1000);

    const buddyPass = await prisma.$transaction(async (tx) => {
      await tx.studentOrder.update({
        where: { id: order.id },
        data: { pickupMode: "BUDDY" },
      });

      if (order.buddyPass) {
        return tx.buddyPass.update({
          where: { id: order.buddyPass.id },
          data: {
            token,
            buddyName: body.buddyName.trim(),
            buddyRollNo: body.buddyRollNo.trim(),
            buddyHostel: body.buddyHostel || "Hostel 1 (Boys)",
            qrDataUrl,
            status: "ACTIVE",
            redeemedAt: null,
            redeemedBy: null,
            expiresAt,
          },
        });
      }

      return tx.buddyPass.create({
        data: {
          token,
          orderId: order.id,
          buddyName: body.buddyName.trim(),
          buddyRollNo: body.buddyRollNo.trim(),
          buddyHostel: body.buddyHostel || "Hostel 1 (Boys)",
          qrDataUrl,
          status: "ACTIVE",
          expiresAt,
        },
      });
    });

    emitCampusEvent("READINESS_UPDATED", { orderId: order.id });
    return NextResponse.json({ buddyPass });
  } catch (error) {
    console.error("POST /api/buddy-pass error:", error);
    return NextResponse.json(
      { error: "Failed to generate Buddy Pickup pass." },
      { status: 500 }
    );
  }
}
