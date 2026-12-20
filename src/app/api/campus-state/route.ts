import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { seedCampusDropDatabase } from "@/lib/domain/seed-service";
import { getSwiggyMCPAdapter } from "@/lib/swiggy-mcp";
import { calculatePooledDeliveryFee } from "@/lib/domain/campus-math";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await seedCampusDropDatabase();

    const mcp = getSwiggyMCPAdapter();
    const [catalog, dropSlots, orders, monthlyMetrics] = await Promise.all([
      mcp.fetchCampusCatalog(),
      prisma.dropSlot.findMany({ orderBy: { cutoffMinutesFromNow: "asc" } }),
      prisma.studentOrder.findMany({
        include: {
          dropSlot: true,
          buddyPass: true,
          items: { include: { menuItem: { include: { restaurant: true } } } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.monthlySavingsMetric.findMany({
        orderBy: { monthOrder: "asc" },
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
      orders.find((o) => o.status !== "COLLECTED") ?? orders[0] ?? null;

    return NextResponse.json({
      mcpMetadata: catalog.metadata,
      menuItems: catalog.items,
      dropSlots: normalizedSlots,
      activeOrder,
      orders,
      monthlyMetrics,
    });
  } catch (error) {
    console.error("GET /api/campus-state error:", error);
    return NextResponse.json(
      { error: "Failed to load CampusDrop state" },
      { status: 500 }
    );
  }
}
