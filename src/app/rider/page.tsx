"use client";

import Link from "next/link";
import {
  Bike,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Store,
  AlertTriangle,
  QrCode,
  ClipboardList,
  TimerReset,
} from "lucide-react";
import { RiderShell } from "@/components/rider/RiderShell";
import { useCampusStore } from "@/store/useCampusStore";

export default function RiderDashboardPage() {
  const {
    riders,
    batches,
    performRiderBatchAction,
    consolidateOrders,
    isMutating,
  } = useCampusStore();

  const activeBatch =
    batches.find((b) => b.status !== "COMPLETED") ?? batches[0] ?? null;
  const activeRider = activeBatch?.rider ?? riders[0] ?? null;

  const batchOrders = activeBatch?.orders ?? [];
  const totalAssigned = batchOrders.length;
  const collectedCount = batchOrders.filter(
    (o) => o.order.status === "COLLECTED"
  ).length;
  const pendingCount = totalAssigned - collectedCount;
  const readyCount = batchOrders.filter((o) =>
    ["LEAVING_HOSTEL", "WALKING", "AT_GATE", "BUDDY_COLLECTING"].includes(
      o.order.readinessStatus
    )
  ).length;

  return (
    <RiderShell>
      <div className="space-y-6">
        {/* Rider Profile & Availability */}
        <section className="flex flex-col justify-between gap-4 rounded-[28px] bg-[#231937] p-5 text-white shadow-xl sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF5937] text-white">
              <Bike className="h-7 w-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-poster text-2xl tracking-wide">
                  {activeRider?.name ?? "Vikram Kumar"}
                </h1>
                <span className="rounded-full bg-[#BDEB87] px-2.5 py-0.5 text-[11px] font-extrabold text-[#231937]">
                  {activeRider?.status ?? "AVAILABLE"}
                </span>
              </div>
              <p className="font-numeric text-xs text-[#E9DDF8]/80">
                {activeRider?.vehicleNumber ?? "JH-15-E-4821"} • Rating{" "}
                {activeRider?.rating ?? 4.8} ★ •{" "}
                {activeRider?.completedBatches ?? 18} campus batches
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/rider/manifest"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-white/12 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <ClipboardList className="h-4 w-4 text-[#FFCD40]" />
              Manifest ({totalAssigned})
            </Link>
            <Link
              href="/rider/scan"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#FF5937] px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#e84b2b]"
            >
              <QrCode className="h-4 w-4" />
              Verify QR Collection
            </Link>
          </div>
        </section>

        {/* KPI Grid */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="cd-card rounded-2xl p-4">
            <span className="text-[11px] font-bold uppercase text-[#20172E]/60">
              Assigned Orders
            </span>
            <p className="font-numeric mt-1 text-3xl font-extrabold text-[#231937]">
              {totalAssigned}
            </p>
          </div>
          <div className="cd-card rounded-2xl p-4">
            <span className="text-[11px] font-bold uppercase text-[#20172E]/60">
              Ready Students
            </span>
            <p className="font-numeric mt-1 text-3xl font-extrabold text-[#FF5937]">
              {readyCount}
            </p>
          </div>
          <div className="cd-card rounded-2xl p-4">
            <span className="text-[11px] font-bold uppercase text-[#20172E]/60">
              Pending Handover
            </span>
            <p className="font-numeric mt-1 text-3xl font-extrabold text-[#231937]">
              {pendingCount}
            </p>
          </div>
          <div className="rounded-2xl bg-[#BDEB87] p-4 text-[#231937]">
            <span className="text-[11px] font-extrabold uppercase">
              Collected
            </span>
            <p className="font-numeric mt-1 text-3xl font-extrabold">
              {collectedCount}
            </p>
          </div>
        </section>

        {/* Assigned Delivery Batch Card & Primary Actions */}
        {!activeBatch ? (
          <div className="cd-card rounded-[28px] p-8 text-center space-y-3">
            <p className="font-poster text-2xl text-[#231937]">
              NO ASSIGNED DELIVERY BATCH
            </p>
            <p className="text-xs text-[#20172E]/70">
              Run order consolidation to bundle compatible campus orders into a rider batch.
            </p>
            <button
              type="button"
              disabled={isMutating}
              onClick={() => consolidateOrders({ maxCapacity: 8 })}
              className="min-h-[46px] rounded-full bg-[#FF5937] px-6 py-3 text-xs font-bold text-white cursor-pointer"
            >
              Run Consolidation Engine
            </button>
          </div>
        ) : (
          <section className="cd-card rounded-[28px] p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#231937]/10 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-poster text-2xl text-[#231937]">
                    {activeBatch.batchCode}
                  </span>
                  <span className="rounded-full bg-[#FFCD40] px-3 py-0.5 font-numeric text-xs font-extrabold text-[#231937]">
                    {activeBatch.status}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-[#20172E]/70">
                  {activeBatch.dropSlot.label} • Capacity {activeBatch.orderCount}
                  /{activeBatch.capacity} packages
                </p>
              </div>

              <div className="rounded-2xl bg-[#FFF5DE] px-4 py-2.5 text-right">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[#20172E]/60">
                  <Clock className="h-3 w-3 text-[#FF5937]" />
                  ETA to BIT Gate
                </span>
                <p className="font-numeric text-xl font-extrabold text-[#231937]">
                  {activeBatch.etaMinutes + activeBatch.delayMinutes} min
                  {activeBatch.delayMinutes > 0 && (
                    <span className="ml-1.5 text-xs text-[#FF5937]">
                      (+{activeBatch.delayMinutes}m delay)
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl bg-[#FFF5DE]/70 p-4">
                <Store className="mt-0.5 h-5 w-5 text-[#FF5937]" />
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#20172E]/55">
                    Restaurant Pickup
                  </span>
                  <p className="font-support text-sm font-extrabold text-[#231937]">
                    {activeBatch.restaurantName}
                  </p>
                  <p className="text-xs text-[#20172E]/65">
                    {activeBatch.orderCount} tagged bags • Pre-sorted
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-[#FFF5DE]/70 p-4">
                <MapPin className="mt-0.5 h-5 w-5 text-[#231937]" />
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#20172E]/55">
                    Campus Destination
                  </span>
                  <p className="font-support text-sm font-extrabold text-[#231937]">
                    {activeBatch.pickupLocation}
                  </p>
                  <p className="text-xs text-[#20172E]/65">
                    650m from BIT Hostels • Gate handoff only
                  </p>
                </div>
              </div>
            </div>

            {/* Primary Rider Actions (Large High-Contrast Touch Controls) */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <button
                type="button"
                disabled={isMutating || activeBatch.status !== "PENDING"}
                onClick={() =>
                  performRiderBatchAction(activeBatch.id, "ACCEPT_BATCH")
                }
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#231937] px-4 py-3 text-sm font-bold text-[#FFCD40] transition hover:opacity-95 disabled:opacity-35 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                1. Accept Batch
              </button>

              <button
                type="button"
                disabled={
                  isMutating ||
                  !["PENDING", "ACCEPTED"].includes(activeBatch.status)
                }
                onClick={() =>
                  performRiderBatchAction(activeBatch.id, "CONFIRM_PICKUP")
                }
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#231937] px-4 py-3 text-sm font-bold text-white transition hover:opacity-95 disabled:opacity-35 cursor-pointer"
              >
                <Package className="h-4 w-4 text-[#BDEB87]" />
                2. Confirm Kitchen Pickup
              </button>

              <button
                type="button"
                disabled={
                  isMutating ||
                  !["ACCEPTED", "PICKED_UP"].includes(activeBatch.status)
                }
                onClick={() =>
                  performRiderBatchAction(activeBatch.id, "START_DELIVERY")
                }
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#FF5937] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#e84b2b] disabled:opacity-35 cursor-pointer"
              >
                <Bike className="h-4 w-4" />
                3. Start Delivery
              </button>

              <button
                type="button"
                disabled={
                  isMutating ||
                  !["PENDING", "ACCEPTED", "PICKED_UP", "EN_ROUTE"].includes(
                    activeBatch.status
                  )
                }
                onClick={() =>
                  performRiderBatchAction(
                    activeBatch.id,
                    "REPORT_DELAY",
                    activeBatch.delayMinutes > 0 ? 0 : 5
                  )
                }
                className={`flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition disabled:opacity-35 cursor-pointer ${
                  activeBatch.delayMinutes > 0
                    ? "border-[#231937] bg-[#FFCD40] text-[#231937]"
                    : "border-[#FF5937] bg-white text-[#FF5937] hover:bg-[#FFF5DE]"
                }`}
              >
                {activeBatch.delayMinutes > 0 ? (
                  <>
                    <TimerReset className="h-4 w-4" />
                    Clear +5m Delay
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4" />
                    Report +5m Delay
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={
                  isMutating ||
                  !["PICKED_UP", "EN_ROUTE"].includes(activeBatch.status)
                }
                onClick={() =>
                  performRiderBatchAction(activeBatch.id, "ARRIVE_AT_CAMPUS")
                }
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#FFCD40] px-4 py-3 text-sm font-extrabold text-[#231937] transition hover:opacity-95 disabled:opacity-35 cursor-pointer"
              >
                <MapPin className="h-4 w-4" />
                4. Arrive at Campus Gate
              </button>

              <button
                type="button"
                disabled={
                  isMutating ||
                  !["AT_GATE", "EN_ROUTE"].includes(activeBatch.status)
                }
                onClick={() =>
                  performRiderBatchAction(activeBatch.id, "COMPLETE_BATCH")
                }
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#BDEB87] px-4 py-3 text-sm font-extrabold text-[#231937] transition hover:opacity-95 disabled:opacity-35 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                5. Complete Batch
              </button>
            </div>
          </section>
        )}
      </div>
    </RiderShell>
  );
}
