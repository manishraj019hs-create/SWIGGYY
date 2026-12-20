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
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { ORDER_STAGES, getStageIndex } from "@/lib/domain/campus-math";

const STAGE_ICONS = [
  Sparkles,
  ChefHat,
  PackageCheck,
  Bike,
  MapPin,
  Check,
];

export default function OrderTrackingPage() {
  const { activeOrder, runDemoAction, isMutating } = useCampusStore();

  if (!activeOrder) {
    return (
      <div className="cd-card mx-auto max-w-xl rounded-[26px] p-8 text-center">
        <h1 className="font-display text-2xl font-extrabold">
          No Active Order to Track
        </h1>
        <p className="mt-2 text-sm text-[#182B26]/70">
          Place an order or restore the BIT Deoghar demo state to track the 6-stage campus drop lifecycle.
        </p>
        <button
          type="button"
          onClick={() => runDemoAction("RESET")}
          className="mt-4 rounded-full bg-[#FF632C] px-5 py-2.5 text-xs font-bold text-[#FAF9F5] cursor-pointer"
        >
          Load Demo Order
        </button>
      </div>
    );
  }

  const currentIdx = getStageIndex(activeOrder.status);
  const currentStage = ORDER_STAGES[currentIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C5F17D]/65 px-3 py-1 text-[11px] font-bold text-[#103E36]">
            Live Pooled Drop Telemetry (Simulated)
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#182B26] sm:text-3xl">
            Order {activeOrder.orderCode} Tracking
          </h1>
          <p className="mt-1 text-sm text-[#182B26]/70">
            {activeOrder.dropSlot.label} • {activeOrder.dropSlot.participantCount}{" "}
            students bundled into one Deoghar-to-Main-Gate trip.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isMutating || currentIdx >= ORDER_STAGES.length - 1}
            onClick={() =>
              runDemoAction("ADVANCE_STAGE", { orderId: activeOrder.id })
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF632C] px-4 py-2.5 text-xs font-bold text-[#FAF9F5] shadow-sm transition hover:bg-[#e85521] disabled:opacity-45 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            Advance Next Stage (Demo)
          </button>

          {currentIdx === ORDER_STAGES.length - 1 && (
            <button
              type="button"
              disabled={isMutating}
              onClick={() => runDemoAction("RESET")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#103E36] px-4 py-2.5 text-xs font-bold text-[#C5F17D] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay Journey
            </button>
          )}
        </div>
      </div>

      {/* Animated Rider Movement Bar */}
      <div className="rounded-[26px] bg-[#103E36] p-5 text-[#FAF9F5] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#C5F17D]">
              Current Stage ({currentIdx + 1} of 6)
            </p>
            <h2 className="font-display text-xl font-extrabold">
              {currentStage.label}
            </h2>
            <p className="mt-0.5 text-xs text-[#FAF9F5]/80">
              {currentStage.description}
            </p>
          </div>

          <div className="rounded-2xl bg-[#0B2E28] px-4 py-2.5 text-right">
            <p className="text-[10px] uppercase tracking-wider text-[#FAF9F5]/60">
              Assigned Rider (Simulated)
            </p>
            <p className="font-display text-xs font-bold text-[#FAF9F5]">
              {activeOrder.dropSlot.riderName} •{" "}
              <span className="font-numeric text-[#C5F17D]">
                {activeOrder.dropSlot.riderVehicle}
              </span>
            </p>
          </div>
        </div>

        {/* Animated Rider Track */}
        <div className="relative mt-7 pb-2">
          <div className="h-3 w-full overflow-hidden rounded-full bg-[#0B2E28]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${currentStage.riderProgress}%` }}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}
              className="h-full rounded-full bg-gradient-to-r from-[#C5F17D] to-[#FF632C]"
            />
          </div>

          <motion.div
            animate={{ left: `calc(${currentStage.riderProgress}% - 18px)` }}
            transition={{ type: "spring", stiffness: 90, damping: 18 }}
            className="absolute -top-3.5 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#FAF9F5] bg-[#FF632C] text-[#FAF9F5] shadow-lg"
          >
            <Bike className="h-5 w-5" />
          </motion.div>

          <div className="mt-3 flex justify-between font-numeric text-[11px] font-semibold text-[#FAF9F5]/70">
            <span>Deoghar Kitchens</span>
            <span>Pooled Hub</span>
            <span>BIT Main Gate (650m)</span>
          </div>
        </div>
      </div>

      {/* 6-Stage Vertical Timeline + Order Summary */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="cd-card rounded-[26px] p-5 sm:p-6 lg:col-span-7">
          <h3 className="mb-4 font-display text-base font-bold text-[#182B26]">
            Delivery Lifecycle Milestones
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
                        ? "border-[#FF632C] bg-[#FF632C] text-[#FAF9F5] shadow-sm"
                        : completed
                        ? "border-[#103E36] bg-[#103E36] text-[#C5F17D]"
                        : "border-[#182B26]/15 bg-[#FAF9F5] text-[#182B26]/35"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 pt-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-display text-sm font-bold ${
                          completed ? "text-[#182B26]" : "text-[#182B26]/45"
                        }`}
                      >
                        {stage.label}
                      </span>
                      {isCurrent && (
                        <span className="rounded-full bg-[#FF632C]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#FF632C]">
                          Active
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-0.5 text-xs ${
                        completed ? "text-[#182B26]/70" : "text-[#182B26]/40"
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

        {/* Right: Order Items + Coordination Shortcuts */}
        <div className="space-y-4 lg:col-span-5">
          <div className="cd-card rounded-[26px] p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-[#182B26]">
              Your Independent Basket
            </h3>
            <div className="space-y-2 border-b border-[#182B26]/10 pb-3 text-xs">
              {activeOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span>
                    {item.quantity}x {item.menuItem.name}
                  </span>
                  <span className="font-numeric font-bold">
                    ₹{item.unitPrice * item.quantity}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-xs text-[#182B26]/70">
              <span>Pooled Delivery Share</span>
              <span className="font-numeric font-semibold">
                ₹{activeOrder.pooledDelivery}
              </span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-[#182B26]">
              <span>Paid (Simulated)</span>
              <span className="font-numeric">₹{activeOrder.finalPayable}</span>
            </div>
            <div className="rounded-xl bg-[#C5F17D]/55 px-3 py-2 text-xs font-bold text-[#103E36]">
              Est. ₹{activeOrder.totalSavings} saved on this drop
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/walksync"
              className="cd-card flex flex-col items-start gap-2 rounded-[22px] p-4 transition hover:-translate-y-0.5"
            >
              <Footprints className="h-5 w-5 text-[#FF632C]" />
              <span className="font-display text-sm font-bold">WalkSync</span>
              <span className="text-[11px] text-[#182B26]/65">
                Sync 650m gate walk
              </span>
            </Link>

            <Link
              href="/buddy"
              className="cd-card flex flex-col items-start gap-2 rounded-[22px] p-4 transition hover:-translate-y-0.5"
            >
              <QrCode className="h-5 w-5 text-[#103E36]" />
              <span className="font-display text-sm font-bold">Buddy QR</span>
              <span className="text-[11px] text-[#182B26]/65">
                Single-use gate pass
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
