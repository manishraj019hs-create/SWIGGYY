import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { seedCampusDropDatabase } from "@/lib/domain/seed-service";
import { resolveSwiggyCatalogWithMode } from "@/lib/swiggy-mcp";
import { calculatePooledDeliveryFee } from "@/lib/domain/campus-math";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await seedCampusDropDatabase();

    const [
      catalog,
      dropSlots,
      orders,
      monthlyMetrics,
      riders,
      batches,
      restaurants,
      pickupEvents,
    ] = await Promise.all([
      resolveSwiggyCatalogWithMode(),
      prisma.dropSlot.findMany({ orderBy: { cutoffMinutesFromNow: "asc" } }),
      prisma.studentOrder.findMany({
        include: {
          dropSlot: true,
          buddyPass: true,
          batchAssignment: { include: { batch: true } },
          items: { include: { menuItem: { include: { restaurant: true } } } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.monthlySavingsMetric.findMany({
        orderBy: { monthOrder: "asc" },
      }),
      prisma.deliveryPartner.findMany({ orderBy: { code: "asc" } }),
      prisma.deliveryBatch.findMany({
        include: {
          rider: true,
          dropSlot: true,
          restaurant: true,
          orders: {
            include: {
              order: {
                include: {
                  buddyPass: true,
                  items: { include: { menuItem: true } },
                },
              },
            },
            orderBy: { packageNumber: "asc" },
          },
          events: { orderBy: { createdAt: "desc" } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.restaurant.findMany({
        include: { menuItems: true },
        orderBy: { name: "asc" },
      }),
      prisma.pickupEvent.findMany({
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
    ]);

    const normalizedSlots = dropSlots.map((slot) => ({
      ...slot,
      pooledDeliveryFee: calculatePooledDeliveryFee(
        slot.participantCount,
        slot.regularDeliveryFee
      ),
    }));

    const activeOrder =
      orders.find((o) => !o.isDemoOrder) ??
      orders.find((o) => o.status !== "COLLECTED") ??
      orders[0] ??
      null;

    return NextResponse.json({
      mcpMetadata: catalog.metadata,
      mcpAddresses: catalog.addresses,
      mcpRestaurants: catalog.restaurants,
      menuItems: catalog.items,
      dropSlots: normalizedSlots,
      activeOrder,
      orders,
      monthlyMetrics,
      riders,
      batches,
      restaurants,
      pickupEvents,
    });
  } catch (error) {
    console.error("GET /api/campus-state error:", error);
    return NextResponse.json(
      { error: "Failed to load CampusDrop state" },
      { status: 500 }
    );
  }
}
