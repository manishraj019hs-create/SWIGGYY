"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Check,
  Bike,
  ChefHat,
  PackageCheck,
  MapPin,
  Sparkles,
  Play,
  Footprints,
  QrCode,
  RotateCcw,
  BellRing,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import {
  ORDER_STAGES,
  calculateWalkSync,
  getStageIndex,
} from "@/lib/domain/campus-math";

const STAGE_ICONS = [Sparkles, ChefHat, PackageCheck, Bike, MapPin, Check];

export default function OrderTrackingPage() {
  const { activeOrder, runDemoAction, updateReadinessStatus, isMutating } =
    useCampusStore();

  if (!activeOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <div className="cd-card rounded-[28px] p-8">
          <h1 className="font-poster text-3xl text-[#231937]">
            NO ACTIVE ORDER TO TRACK
          </h1>
          <p className="mt-2 text-sm text-[#20172E]/70">
            Restore the BIT Deoghar demo state to experience all 6 live tracking stages.
          </p>
          <button
            type="button"
            onClick={() => runDemoAction("RESET")}
            className="mt-4 min-h-[44px] rounded-full bg-[#FF5937] px-6 py-2.5 text-xs font-bold text-white cursor-pointer"
          >
            Load Demo Order
          </button>
        </div>
      </div>
    );
  }

  const currentIdx = getStageIndex(activeOrder.status);
  const currentStage = ORDER_STAGES[currentIdx];
  const walkPlan = calculateWalkSync(
    activeOrder.dropSlot.etaMinutesFromNow,
    activeOrder.dropSlot.riderDelayMinutes,
    activeOrder.walkingMins
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12 space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCD40] px-3 py-1 text-xs font-extrabold text-[#231937]">
            Live Pooled Drop Telemetry (Simulated)
          </span>
          <h1 className="mt-2 font-poster text-[clamp(2.2rem,5vw,3.6rem)] leading-[0.95] text-[#231937]">
            ORDER <span className="text-[#FF5937]">{activeOrder.orderCode}</span>{" "}
            TRACKING
          </h1>
          <p className="mt-1 text-sm text-[#20172E]/75">
            {activeOrder.dropSlot.label} •{" "}
            {activeOrder.dropSlot.participantCount} BIT students pooled together.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isMutating || currentIdx >= ORDER_STAGES.length - 1}
            onClick={() =>
              runDemoAction("ADVANCE_STAGE", { orderId: activeOrder.id })
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#FF5937] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#e84b2b] disabled:opacity-45 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            Advance Next Stage (Demo)
          </button>

          {currentIdx === ORDER_STAGES.length - 1 && (
            <button
              type="button"
              disabled={isMutating}
              onClick={() => runDemoAction("RESET")}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#231937] px-5 py-2.5 text-xs font-bold text-[#FFCD40] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay Journey
            </button>
          )}
        </div>
      </div>

      {/* Animated Route & Rider Progress */}
      <div className="cd-aubergine-card rounded-[30px] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFCD40]">
              Stage {currentIdx + 1} of 6 • ETA ~{walkPlan.effectiveEtaMins} min
            </p>
            <h2 className="font-poster text-2xl sm:text-3xl">
              {currentStage.label}
            </h2>
            <p className="mt-1 text-xs text-[#E9DDF8]/80">
              {currentStage.description}
            </p>
          </div>

          <div className="rounded-2xl bg-[#191128] px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#E9DDF8]/60">
              Assigned Rider (Simulated)
            </p>
            <p className="font-support text-xs font-bold text-white">
              {activeOrder.dropSlot.riderName} •{" "}
              <span className="font-numeric text-[#BDEB87]">
                {activeOrder.dropSlot.riderVehicle}
              </span>
            </p>
          </div>
        </div>

        {/* Moving Rider Track */}
        <div className="relative mt-8 pb-2">
          <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#191128]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${currentStage.riderProgress}%` }}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}
              className="h-full rounded-full bg-gradient-to-r from-[#FFCD40] via-[#FF5937] to-[#BDEB87]"
            />
          </div>

          <motion.div
            animate={{ left: `calc(${currentStage.riderProgress}% - 20px)` }}
            transition={{ type: "spring", stiffness: 90, damping: 18 }}
            className="absolute -top-3.5 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-[#FF5937] text-white shadow-xl"
          >
            <Bike className="h-5 w-5" />
          </motion.div>

          <div className="mt-3 flex justify-between font-numeric text-[11px] font-bold text-[#E9DDF8]/75">
            <span>Deoghar Kitchens</span>
            <span>Pooled Bag Hub</span>
            <span>BIT Main Gate (650m)</span>
          </div>
        </div>

        {/* Departure Reminder + Minimal Student Readiness Controls */}
        <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl bg-[#191128] px-4 py-3 text-xs sm:flex-row sm:items-center">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-2 font-semibold text-[#BDEB87]">
              <BellRing className="h-4 w-4 text-[#FFCD40]" />
              WalkSync Reminder: {walkPlan.headline}
            </span>
            <p className="text-[11px] text-[#E9DDF8]/75">
              Readiness:{" "}
              <strong className="text-[#FFCD40]">
                {activeOrder.readinessStatus.replaceAll("_", " ")}
              </strong>{" "}
              (synced to Rider Manifest &amp; Ops)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isMutating || activeOrder.status === "COLLECTED"}
              onClick={() =>
                updateReadinessStatus(activeOrder.id, "LEAVING_HOSTEL")
              }
              className="min-h-[38px] rounded-full bg-[#FFCD40] px-3.5 py-1.5 font-bold text-[#231937] hover:opacity-95 disabled:opacity-45 cursor-pointer"
            >
              I&apos;m leaving now
            </button>
            <button
              type="button"
              disabled={isMutating || activeOrder.status === "COLLECTED"}
              onClick={() => updateReadinessStatus(activeOrder.id, "AT_GATE")}
              className="min-h-[38px] rounded-full bg-[#BDEB87] px-3.5 py-1.5 font-bold text-[#231937] hover:opacity-95 disabled:opacity-45 cursor-pointer"
            >
              I&apos;m at the gate
            </button>
            <Link
              href="/buddy"
              className="inline-flex min-h-[38px] items-center rounded-full border border-white/25 px-3.5 py-1.5 font-bold text-white hover:bg-white/10"
            >
              Assign buddy
            </Link>
          </div>
        </div>
      </div>

      {/* Timeline + Order & QR Shortcut */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="cd-card rounded-[28px] p-6 lg:col-span-7">
          <h3 className="mb-4 font-support text-base font-extrabold text-[#231937]">
            Live Status Timeline
          </h3>
          <div className="space-y-4">
            {ORDER_STAGES.map((stage, idx) => {
              const completed = idx <= currentIdx;
              const isCurrent = idx === currentIdx;
              const Icon = STAGE_ICONS[idx] ?? Check;
              return (
                <div key={stage.key} className="flex items-start gap-3.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
                      isCurrent
                        ? "border-[#FF5937] bg-[#FF5937] text-white shadow-sm"
                        : completed
                        ? "border-[#231937] bg-[#231937] text-[#FFCD40]"
                        : "border-[#231937]/15 bg-[#FFF5DE] text-[#231937]/35"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 pt-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-support text-sm font-bold ${
                          completed ? "text-[#231937]" : "text-[#20172E]/40"
                        }`}
                      >
                        {stage.label}
                      </span>
                      {isCurrent && (
                        <span className="rounded-full bg-[#FF5937]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#FF5937]">
                          Active
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-0.5 text-xs ${
                        completed ? "text-[#20172E]/70" : "text-[#20172E]/40"
                      }`}
                    >
                      {stage.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="cd-card rounded-[28px] p-6 space-y-3">
            <h3 className="font-support text-base font-extrabold text-[#231937]">
              Consolidated Basket Summary
            </h3>
            <div className="space-y-2 border-b border-[#231937]/10 pb-3 text-xs">
              {activeOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span>
                    {item.quantity}× {item.menuItem.name}
                  </span>
                  <span className="font-numeric font-bold">
                    ₹{item.unitPrice * item.quantity}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-xs text-[#20172E]/75">
              <span>Pooled Delivery Share</span>
              <span className="font-numeric font-bold">
                ₹{activeOrder.pooledDelivery}
              </span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-[#231937]">
              <span>Paid (Simulated)</span>
              <span className="font-numeric">₹{activeOrder.finalPayable}</span>
            </div>
            <div className="rounded-xl bg-[#BDEB87] px-3.5 py-2 text-xs font-extrabold text-[#231937]">
              Est. ₹{activeOrder.totalSavings} saved on this campus drop
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/walksync"
              className="cd-card flex flex-col items-start gap-2 rounded-[24px] p-4 transition hover:-translate-y-0.5"
            >
              <Footprints className="h-5 w-5 text-[#FF5937]" />
              <span className="font-support text-sm font-extrabold text-[#231937]">
                WalkSync
              </span>
              <span className="text-[11px] text-[#20172E]/65">
                650m gate timing
              </span>
            </Link>

            <Link
              href="/buddy"
              className="cd-card flex flex-col items-start gap-2 rounded-[24px] p-4 transition hover:-translate-y-0.5"
            >
              <QrCode className="h-5 w-5 text-[#231937]" />
              <span className="font-support text-sm font-extrabold text-[#231937]">
                Collection QR
              </span>
              <span className="text-[11px] text-[#20172E]/65">
                {activeOrder.buddyPass ? "Pass Active" : "Create Buddy Pass"}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
