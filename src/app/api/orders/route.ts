import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import {
  calculateOrderPricing,
  calculatePooledDeliveryFee,
  CAMPUS_CONTEXT,
} from "@/lib/domain/campus-math";
import { emitCampusEvent } from "@/lib/realtime/event-bus";

interface CreateOrderBody {
  studentName: string;
  studentRollNo: string;
  hostelName: string;
  dropSlotId: string;
  pickupMode: "SELF" | "BUDDY";
  walkingMins?: number;
  buddyName?: string;
  buddyRollNo?: string;
  buddyHostel?: string;
  items: { menuItemId: string; quantity: number }[];
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as CreateOrderBody;

    if (!body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: "Your CampusDrop cart is empty." },
        { status: 400 }
      );
    }

    const dropSlot = await prisma.dropSlot.findUnique({
      where: { id: body.dropSlotId },
    });

    if (!dropSlot) {
      return NextResponse.json(
        { error: "Selected drop window was not found." },
        { status: 404 }
      );
    }

    const menuItemIds = body.items.map((i) => i.menuItemId);
    const dbMenuItems = await prisma.menuItem.findMany({
      where: { id: { in: menuItemIds } },
    });

    const pricedItems = body.items
      .map((cartItem) => {
        const found = dbMenuItems.find((m) => m.id === cartItem.menuItemId);
        if (!found) return null;
        return {
          menuItemId: found.id,
          restaurantId: found.restaurantId,
          quantity: Math.max(1, cartItem.quantity),
          dropPrice: found.dropPrice,
          regularPrice: found.regularPrice,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    // If cart contained live-discovered Swiggy items not in local simulated MenuItem table,
    // bind to a safe local sandbox item reference so CampusDrop simulation never touches live Swiggy.
    if (pricedItems.length === 0) {
      const fallbackItem = await prisma.menuItem.findFirst();
      if (fallbackItem) {
        pricedItems.push({
          menuItemId: fallbackItem.id,
          restaurantId: fallbackItem.restaurantId,
          quantity: Math.max(1, body.items[0].quantity),
          dropPrice: fallbackItem.dropPrice,
          regularPrice: fallbackItem.regularPrice,
        });
      }
    }

    if (pricedItems.length === 0) {
      return NextResponse.json(
        { error: "No valid menu items in order." },
        { status: 400 }
      );
    }

    const nextParticipantCount = dropSlot.participantCount + 1;
    const pricing = calculateOrderPricing(
      pricedItems,
      nextParticipantCount,
      dropSlot.regularDeliveryFee
    );

    const orderCode = `CD-${Math.floor(1000 + Math.random() * 9000)}`;
    const walkingMins = Math.max(
      CAMPUS_CONTEXT.minWalkingMins,
      Math.min(
        CAMPUS_CONTEXT.maxWalkingMins,
        body.walkingMins ?? CAMPUS_CONTEXT.defaultWalkingMins
      )
    );
    const primaryRestaurantId = pricedItems[0].restaurantId;

    const createdOrder = await prisma.$transaction(async (tx) => {
      await tx.dropSlot.update({
        where: { id: dropSlot.id },
        data: {
          participantCount: nextParticipantCount,
          pooledDeliveryFee: calculatePooledDeliveryFee(
            nextParticipantCount,
            dropSlot.regularDeliveryFee
          ),
        },
      });

      const order = await tx.studentOrder.create({
        data: {
          orderCode,
          studentName: body.studentName.trim() || "Aarav Sharma",
          studentRollNo: body.studentRollNo.trim() || "BTECH/60042/23",
          hostelName: body.hostelName || "Hostel 1 (Boys)",
          campusId: "BIT-DEOGHAR",
          pickupLocation: "BIT Main Gate Pickup Hub",
          primaryRestaurantId,
          dropSlotId: dropSlot.id,
          itemsTotal: pricing.itemsTotal,
          regularTotal: pricing.regularItemsTotal,
          regularDelivery: pricing.regularDelivery,
          pooledDelivery: pricing.pooledDelivery,
          packagingFee: pricing.packagingFee,
          finalPayable: pricing.finalPayable,
          totalSavings: pricing.totalSavings,
          pickupMode: body.pickupMode === "BUDDY" ? "BUDDY" : "SELF",
          status: "PLACED",
          readinessStatus:
            body.pickupMode === "BUDDY" ? "BUDDY_COLLECTING" : "PREPARING",
          walkingMins,
          walkDistanceM: CAMPUS_CONTEXT.distanceMeters,
          paymentSimulated: true,
          isDemoOrder: false,
          items: {
            create: pricedItems.map((i) => ({
              menuItemId: i.menuItemId,
              quantity: i.quantity,
              unitPrice: i.dropPrice,
              regularPrice: i.regularPrice,
            })),
          },
        },
      });

      if (body.pickupMode === "BUDDY" && body.buddyName?.trim()) {
        const token = `CD-PASS-${Math.floor(1000 + Math.random() * 9000)}`;
        const qrPayload = JSON.stringify({
          app: "CampusDrop",
          campus: "BIT Mesra Deoghar",
          orderCode: order.orderCode,
          token,
          buddy: `${body.buddyName.trim()} (${body.buddyRollNo?.trim() || "BIT Student"})`,
          simulated: true,
        });
        const qrDataUrl = await QRCode.toDataURL(qrPayload, {
          width: 320,
          margin: 2,
          color: { dark: "#231937", light: "#FFF5DE" },
        });

        await tx.buddyPass.create({
          data: {
            token,
            orderId: order.id,
            buddyName: body.buddyName.trim(),
            buddyRollNo: body.buddyRollNo?.trim() || "BTECH/60019/23",
            buddyHostel:
              body.buddyHostel || body.hostelName || "Hostel 1 (Boys)",
            qrDataUrl,
            status: "ACTIVE",
            expiresAt: new Date(Date.now() + 3 * 60 * 60 * 1000),
          },
        });
      }

      return tx.studentOrder.findUnique({
        where: { id: order.id },
        include: {
          dropSlot: true,
          buddyPass: true,
          batchAssignment: { include: { batch: true } },
          items: { include: { menuItem: { include: { restaurant: true } } } },
        },
      });
    });

    emitCampusEvent("ORDER_CREATED", {
      orderCode: createdOrder?.orderCode,
    });

    return NextResponse.json({ order: createdOrder }, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to place simulated order" },
      { status: 500 }
    );
  }
}
