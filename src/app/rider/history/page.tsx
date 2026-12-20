"use client";

import { CheckCircle2, ShieldAlert, History } from "lucide-react";
import { RiderShell } from "@/components/rider/RiderShell";
import { useCampusStore } from "@/store/useCampusStore";

export default function RiderHistoryPage() {
  const { batches, pickupEvents } = useCampusStore();

  const completedBatches = batches.filter((b) => b.status === "COMPLETED");

  return (
    <RiderShell>
      <div className="space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9DDF8] px-3 py-1 text-xs font-extrabold text-[#231937]">
            <History className="h-3.5 w-3.5" />
            Shared Rider Ledger
          </span>
          <h1 className="mt-2 font-poster text-3xl text-[#231937]">
            DELIVERY &amp; SCAN HISTORY
          </h1>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Completed Batches */}
          <div className="cd-card rounded-[26px] p-5 space-y-3">
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              Completed Campus Batches ({completedBatches.length})
            </h2>
            {completedBatches.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#20172E]/60">
                Complete your active batch on the Rider Dashboard to see it archived here.
              </p>
            ) : (
              completedBatches.map((batch) => (
                <div
                  key={batch.id}
                  className="flex items-center justify-between rounded-2xl bg-[#FFF5DE]/70 p-3.5 text-xs"
                >
                  <div>
                    <p className="font-numeric font-extrabold text-[#231937]">
                      {batch.batchCode}
                    </p>
                    <p className="text-[#20172E]/70">
                      {batch.restaurantName} • {batch.orderCount} orders
                    </p>
                  </div>
                  <span className="rounded-full bg-[#BDEB87] px-3 py-1 font-bold text-[#231937]">
                    Completed
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Pickup Verification Audit Trail */}
          <div className="cd-card rounded-[26px] p-5 space-y-3">
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              Gate Verification Audit Trail ({pickupEvents.length})
            </h2>
            {pickupEvents.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#20172E]/60">
                No QR scans recorded yet in this session.
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {pickupEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFF5DE]/60 p-3 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      {ev.result === "SUCCESS" ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      ) : (
                        <ShieldAlert className="h-4 w-4 text-[#FF5937]" />
                      )}
                      <div>
                        <span className="font-numeric font-bold text-[#231937]">
                          {ev.tokenOrCode}
                        </span>
                        <span className="ml-2 text-[11px] text-[#20172E]/60">
                          {ev.method}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        ev.result === "SUCCESS"
                          ? "bg-[#BDEB87] text-[#231937]"
                          : "bg-[#FF5937]/15 text-[#FF5937]"
                      }`}
                    >
                      {ev.result}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </RiderShell>
  );
}
