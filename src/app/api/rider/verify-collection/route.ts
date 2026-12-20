import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitCampusEvent } from "@/lib/realtime/event-bus";

interface VerifyRequest {
  tokenOrCode: string;
  batchId?: string;
  method?: "QR_SCAN" | "MANUAL_CODE" | "SIMULATED_SCAN";
  verifiedBy?: string;
}

function extractToken(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as { token?: string; orderCode?: string };
      return parsed.token ?? parsed.orderCode ?? trimmed;
    } catch {
      return trimmed;
    }
  }
  return trimmed.toUpperCase();
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as VerifyRequest;
    const method = body.method ?? "MANUAL_CODE";
    const verifiedBy = body.verifiedBy ?? "Vikram Kumar";

    if (!body.tokenOrCode?.trim()) {
      return NextResponse.json(
        { error: "Please enter or scan a pass token or order code.", result: "INVALID" },
        { status: 400 }
      );
    }

    const code = extractToken(body.tokenOrCode);

    // Match either BuddyPass.token OR StudentOrder.orderCode
    const pass = await prisma.buddyPass.findUnique({
      where: { token: code },
      include: {
        order: { include: { batchAssignment: true } },
      },
    });

    const directOrder = pass
      ? pass.order
      : await prisma.studentOrder.findUnique({
          where: { orderCode: code },
          include: { batchAssignment: true, buddyPass: true },
        });

    if (!directOrder) {
      await prisma.pickupEvent.create({
        data: {
          batchId: body.batchId ?? null,
          method,
          result: "INVALID",
          tokenOrCode: code,
          verifiedBy,
        },
      });
      return NextResponse.json(
        { error: `Invalid code "${code}". No matching CampusDrop pass or order.`, result: "INVALID" },
        { status: 404 }
      );
    }

    // Verify batch membership if batchId is provided
    if (
      body.batchId &&
      directOrder.batchAssignment &&
      directOrder.batchAssignment.batchId !== body.batchId
    ) {
      await prisma.pickupEvent.create({
        data: {
          orderId: directOrder.id,
          batchId: body.batchId,
          method,
          result: "WRONG_BATCH",
          tokenOrCode: code,
          verifiedBy,
        },
      });
      return NextResponse.json(
        {
          error: `Order ${directOrder.orderCode} belongs to a different delivery batch.`,
          result: "WRONG_BATCH",
        },
        { status: 403 }
      );
    }

    const activePass =
      pass ??
      (await prisma.buddyPass.findUnique({
        where: { orderId: directOrder.id },
      }));

    if (activePass) {
      if (activePass.status === "REVOKED") {
        await prisma.pickupEvent.create({
          data: {
            orderId: directOrder.id,
            batchId: directOrder.batchAssignment?.batchId ?? body.batchId ?? null,
            method,
            result: "REVOKED",
            tokenOrCode: code,
            verifiedBy,
          },
        });
        return NextResponse.json(
          { error: `Pass ${activePass.token} was revoked by the student.`, result: "REVOKED" },
          { status: 409 }
        );
      }

      if (activePass.status === "EXPIRED" || activePass.expiresAt < new Date()) {
        await prisma.buddyPass.update({
          where: { id: activePass.id },
          data: { status: "EXPIRED" },
        });
        await prisma.pickupEvent.create({
          data: {
            orderId: directOrder.id,
            batchId: directOrder.batchAssignment?.batchId ?? body.batchId ?? null,
            method,
            result: "EXPIRED",
            tokenOrCode: code,
            verifiedBy,
          },
        });
        return NextResponse.json(
          { error: `Pass ${activePass.token} has expired.`, result: "EXPIRED" },
          { status: 410 }
        );
      }

      if (activePass.status === "REDEEMED") {
        await prisma.pickupEvent.create({
          data: {
            orderId: directOrder.id,
            batchId: directOrder.batchAssignment?.batchId ?? body.batchId ?? null,
            method,
            result: "ALREADY_REDEEMED",
            tokenOrCode: code,
            verifiedBy,
          },
        });
        return NextResponse.json(
          {
            error: `Pass ${activePass.token} was already redeemed! Single-use lock enforced.`,
            result: "ALREADY_REDEEMED",
          },
          { status: 409 }
        );
      }
    }

    if (directOrder.status === "COLLECTED") {
      await prisma.pickupEvent.create({
        data: {
          orderId: directOrder.id,
          batchId: directOrder.batchAssignment?.batchId ?? body.batchId ?? null,
          method,
          result: "ALREADY_REDEEMED",
          tokenOrCode: code,
          verifiedBy,
        },
      });
      return NextResponse.json(
        {
          error: `Order ${directOrder.orderCode} has already been collected.`,
          result: "ALREADY_REDEEMED",
        },
        { status: 409 }
      );
    }

    // Atomic conditional update to prevent concurrent duplicate collection
    const now = new Date();
    const atomicOutcome = await prisma.$transaction(async (tx) => {
      if (activePass) {
        const passUpdate = await tx.buddyPass.updateMany({
          where: { id: activePass.id, status: "ACTIVE" },
          data: {
            status: "REDEEMED",
            redeemedAt: now,
            redeemedBy: `${activePass.buddyName} (${activePass.buddyRollNo})`,
          },
        });
        if (passUpdate.count === 0) {
          return { conflict: true };
        }
      }

      const orderUpdate = await tx.studentOrder.updateMany({
        where: { id: directOrder.id, status: { not: "COLLECTED" } },
        data: {
          status: "COLLECTED",
          readinessStatus: "COLLECTED",
          collectedAt: now,
        },
      });

      if (orderUpdate.count === 0) {
        return { conflict: true };
      }

      await tx.pickupEvent.create({
        data: {
          orderId: directOrder.id,
          batchId: directOrder.batchAssignment?.batchId ?? body.batchId ?? null,
          method,
          result: "SUCCESS",
          tokenOrCode: code,
          verifiedBy,
        },
      });

      return { conflict: false };
    });

    if (atomicOutcome.conflict) {
      return NextResponse.json(
        {
          error: "Concurrent collection detected — order already redeemed.",
          result: "ALREADY_REDEEMED",
        },
        { status: 409 }
      );
    }

    emitCampusEvent("QR_VERIFIED", {
      orderCode: directOrder.orderCode,
      tokenOrCode: code,
    });

    return NextResponse.json({
      result: "SUCCESS",
      orderCode: directOrder.orderCode,
      collector: activePass
        ? `${activePass.buddyName} (Buddy Pass)`
        : "Student Self-Collection",
      collectedAt: now.toISOString(),
    });
  } catch (error) {
    console.error("POST /api/rider/verify-collection error:", error);
    return NextResponse.json(
      { error: "Verification failed on server." },
      { status: 500 }
    );
  }
}
