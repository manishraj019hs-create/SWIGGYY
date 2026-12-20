"use client";

import { useState } from "react";
import { Layers, Clock } from "lucide-react";
import { OperationsShell } from "@/components/operations/OperationsShell";
import { useCampusStore } from "@/store/useCampusStore";

export default function OperationsDropsPage() {
  const { orders, batches, consolidateOrders, isMutating } = useCampusStore();
  const [capacity, setCapacity] = useState(8);

  const unassignedOrders = orders.filter(
    (o) =>
      o.status !== "COLLECTED" &&
      !batches.some((b) => b.orders.some((bo) => bo.orderId === o.id))
  );

  return (
    <OperationsShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-full bg-[#FFCD40] px-3 py-1 text-xs font-extrabold text-[#231937]">
              Idempotent Consolidation Engine
            </span>
            <h1 className="mt-2 font-poster text-3xl text-[#231937]">
              CAMPUS DROP MANAGEMENT
            </h1>
            <p className="text-xs text-[#20172E]/70">
              Bundles compatible unassigned orders by campus, pickup hub, delivery window, and open kitchen.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 rounded-full border border-[#231937]/15 bg-white px-4 py-2 text-xs font-bold">
              <span>Rider Cap:</span>
              <input
                type="number"
                min={2}
                max={20}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value) || 8)}
                className="w-12 font-numeric text-center font-extrabold text-[#FF5937]"
              />
            </label>

            <button
              type="button"
              disabled={isMutating}
              onClick={() => consolidateOrders({ maxCapacity: capacity })}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FF5937] px-5 py-2 text-xs font-bold text-white shadow-sm cursor-pointer"
            >
              <Layers className="h-4 w-4" />
              Run Consolidation ({unassignedOrders.length} Unassigned)
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Unassigned Queue */}
          <div className="cd-card rounded-[26px] p-5 space-y-3">
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              Unassigned Eligible Queue ({unassignedOrders.length})
            </h2>
            {unassignedOrders.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#20172E]/60">
                All active orders are safely assigned to capacity-bounded rider batches.
              </p>
            ) : (
              unassignedOrders.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between rounded-2xl bg-[#FFF5DE]/70 p-3 text-xs"
                >
                  <div>
                    <span className="font-numeric font-extrabold text-[#231937]">
                      {o.orderCode}
                    </span>
                    <span className="ml-2 text-[#20172E]/70">
                      {o.dropSlot.label} • {o.items[0]?.menuItem.restaurant.name}
                    </span>
                  </div>
                  <span className="rounded-full bg-[#FFCD40] px-2.5 py-0.5 text-[10px] font-extrabold text-[#231937]">
                    {o.status}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Batch Audit Events */}
          <div className="cd-card rounded-[26px] p-5 space-y-3">
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              Recent Delivery &amp; ETA Events
            </h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {batches
                .flatMap((b) =>
                  b.events.map((ev) => ({ ...ev, batchCode: b.batchCode }))
                )
                .slice(0, 12)
                .map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-start gap-2.5 rounded-2xl bg-[#FFF5DE]/60 p-3 text-xs"
                  >
                    <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF5937]" />
                    <div>
                      <span className="font-numeric font-extrabold text-[#231937]">
                        {ev.batchCode} • {ev.eventType}
                      </span>
                      <p className="text-[#20172E]/75">{ev.message}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </OperationsShell>
  );
}
