import { NextResponse } from "next/server";
import { runOrderConsolidation } from "@/lib/domain/consolidation-engine";
import { emitCampusEvent } from "@/lib/realtime/event-bus";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      dropSlotId?: string;
      maxCapacity?: number;
      assignRider?: boolean;
    };

    const result = await runOrderConsolidation({
      dropSlotId: body.dropSlotId,
      maxCapacity: body.maxCapacity ?? 8,
      assignRider: body.assignRider ?? true,
    });

    emitCampusEvent("CONSOLIDATED", {
      createdCount: result.createdBatches.length,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/consolidate error:", error);
    return NextResponse.json(
      { error: "Failed to consolidate orders." },
      { status: 500 }
    );
  }
}
