"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Users,
  Sparkles,
  ShieldAlert,
  Footprints,
  Radar,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { CampusDeliveryHero } from "@/components/illustrations/CampusDeliveryHero";
import { FoodCard } from "@/components/food/FoodCard";
import { CAMPUS_CONTEXT, ORDER_STAGES, getStageIndex } from "@/lib/domain/campus-math";

const BUDGET_OPTIONS = [
  { label: "All Budgets", value: null },
  { label: "Under ₹99", value: 99 },
  { label: "Under ₹149", value: 149 },
  { label: "Under ₹199", value: 199 },
];

export default function HomePage() {
  const {
    dropSlots,
    selectedDropSlotId,
    selectDropSlot,
    menuItems,
    budgetMax,
    setBudgetMax,
    activeOrder,
    mcpMetadata,
    setDemoPanelOpen,
  } = useCampusStore();

  const activeSlot =
    dropSlots.find((s) => s.id === selectedDropSlotId) ?? dropSlots[0];

  // Live ticking countdown in seconds for the selected drop cutoff
  const [tickState, setTickState] = useState<{ slotId: string; count: number }>({
    slotId: "",
    count: 0,
  });
  const activeSlotId = activeSlot?.id ?? "";
  useEffect(() => {
    const interval = setInterval(() => {
      setTickState((prev) => ({
        slotId: activeSlotId,
        count: prev.slotId === activeSlotId ? prev.count + 1 : 1,
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeSlotId]);

  const tickSeconds =
    tickState.slotId === activeSlotId ? tickState.count : 0;

  const remainingCutoffSecs = Math.max(
    60,
    (activeSlot?.cutoffMinutesFromNow ?? 18) * 60 - tickSeconds
  );
  const minsLeft = Math.floor(remainingCutoffSecs / 60);
  const secsLeft = remainingCutoffSecs % 60;

  const filteredPreview = useMemo(() => {
    const list = budgetMax
      ? menuItems.filter((item) => item.dropPrice <= budgetMax)
      : menuItems;
    return list.slice(0, 6);
  }, [menuItems, budgetMax]);

  const deliverySavings = activeSlot
    ? activeSlot.regularDeliveryFee - activeSlot.pooledDeliveryFee
    : 37;

  const activeStage = activeOrder
    ? ORDER_STAGES[getStageIndex(activeOrder.status)]
    : null;

  return (
    <div className="space-y-8">
      {/* Campus Reality Banner */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#103E36]/12 bg-[#F2EFE6]/70 px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[#182B26]">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#103E36]">
            <ShieldAlert className="h-3.5 w-3.5 text-[#FF632C]" />
            Canteen closes at {CAMPUS_CONTEXT.canteenClosesAt}
          </span>
          <span className="hidden text-[#182B26]/30 sm:inline">•</span>
          <span>Hostels are {CAMPUS_CONTEXT.distanceMeters}m from Main Gate</span>
          <span className="hidden text-[#182B26]/30 sm:inline">•</span>
          <span>Delivery partners stop at Gate</span>
        </div>
        <button
          type="button"
          onClick={() => setDemoPanelOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#103E36] px-3 py-1 text-[11px] font-bold text-[#C5F17D] transition hover:opacity-95 cursor-pointer"
        >
          <Sparkles className="h-3 w-3" />
          Try 2-Min Judge Demo
        </button>
      </section>

      {/* Hero Section: Tagline + Animated Delivery Illustration + Live Drop Panel */}
      <section className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#C5F17D]/55 px-3 py-1 text-xs font-bold text-[#103E36]">
              BIT Mesra, Deoghar Campus • Scheduled Drop
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.12] text-[#182B26] sm:text-4xl lg:text-[42px]">
              Order individually.{" "}
              <span className="text-[#FF632C]">Deliver together.</span> Save
              collectively.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#182B26]/75 sm:text-base">
              Independent hostel orders bundled into scheduled city-to-gate
              drops—cutting ₹49 individual fees down to ₹{activeSlot?.pooledDeliveryFee ?? 12} while
              WalkSync times your 650m walk to the Main Gate.
            </p>
          </div>

          <CampusDeliveryHero
            participantCount={activeSlot?.participantCount ?? 18}
            etaMins={activeSlot?.etaMinutesFromNow ?? 24}
            riderDelayMins={activeSlot?.riderDelayMinutes ?? 0}
          />
        </div>

        {/* Next Scheduled Drop Card */}
        <div className="cd-card flex flex-col justify-between rounded-[26px] p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#103E36]/75">
                Next Scheduled Drop
              </span>
              <span className="rounded-full bg-[#FAF9F5] border border-[#182B26]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#182B26]/70">
                Simulated Slot
              </span>
            </div>

            {/* Slot Tabs */}
            <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl bg-[#F2EFE6] p-1">
              {dropSlots.map((slot) => {
                const selected = slot.id === activeSlot?.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => selectDropSlot(slot.id)}
                    className={`rounded-xl px-2 py-2 text-center transition cursor-pointer ${
                      selected
                        ? "bg-[#103E36] text-[#FAF9F5] shadow-xs"
                        : "text-[#182B26]/75 hover:text-[#182B26]"
                    }`}
                  >
                    <div className="font-numeric text-xs font-extrabold">
                      {slot.label.split(" ").slice(0, 2).join(" ")}
                    </div>
                    <div
                      className={`text-[10px] ${
                        selected ? "text-[#C5F17D]" : "text-[#182B26]/55"
                      }`}
                    >
                      ₹{slot.pooledDeliveryFee} fee
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Cutoff Countdown */}
            <div className="mt-4 rounded-2xl bg-[#FAF9F5] p-4 border border-[#182B26]/8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#182B26]/65">
                    Order lock-in countdown
                  </p>
                  <p className="font-display text-sm font-bold text-[#182B26]">
                    {activeSlot?.label ?? "7:30 PM Evening Drop"}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl bg-[#FF632C] px-3.5 py-2 text-[#FAF9F5] shadow-xs">
                  <Clock className="h-4 w-4" />
                  <span className="font-numeric text-lg font-extrabold">
                    {String(minsLeft).padStart(2, "0")}:
                    {String(secsLeft).padStart(2, "0")}
                  </span>
                </div>
              </div>

              {/* Participating Student Counter */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#103E36]">
                    <Users className="h-3.5 w-3.5" />
                    <span className="font-numeric font-extrabold">
                      {activeSlot?.participantCount ?? 18}
                    </span>{" "}
                    students participating
                  </span>
                  <span className="font-numeric text-[#182B26]/60">
                    Cap {activeSlot?.maxCapacity ?? 40}
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#182B26]/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          ((activeSlot?.participantCount ?? 18) /
                            (activeSlot?.maxCapacity ?? 40)) *
                            100
                        )
                      )}%`,
                    }}
                    transition={{ duration: 0.6 }}
                    className="h-full rounded-full bg-[#103E36]"
                  />
                </div>
              </div>
            </div>

            {/* Dynamic Savings Indicator */}
            <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#C5F17D]/45 px-4 py-3 text-[#103E36]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide opacity-80">
                  Dynamic Pooled Savings (Est.)
                </p>
                <p className="font-display text-sm font-extrabold">
                  Save ₹{deliverySavings} on delivery alone
                </p>
              </div>
              <div className="text-right font-numeric">
                <div className="text-lg font-extrabold">
                  ₹{activeSlot?.pooledDeliveryFee ?? 12}
                </div>
                <div className="text-[11px] line-through opacity-60">
                  ₹{activeSlot?.regularDeliveryFee ?? 49}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Link
              href="/discover"
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#FF632C] px-5 py-3 text-sm font-bold text-[#FAF9F5] shadow-sm transition hover:bg-[#e85521]"
            >
              Join This Drop
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/walksync"
              className="flex items-center justify-center gap-1.5 rounded-full border border-[#103E36]/20 bg-white px-4 py-3 text-xs font-bold text-[#103E36] transition hover:bg-[#F2EFE6]"
            >
              <Footprints className="h-4 w-4 text-[#FF632C]" />
              WalkSync
            </Link>
          </div>
        </div>
      </section>

      {/* Active Order Strip (so student can jump straight into Track / WalkSync / Buddy) */}
      {activeOrder && activeStage && (
        <section className="cd-card flex flex-col justify-between gap-4 rounded-[22px] p-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#103E36] text-[#C5F17D]">
              <Radar className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-extrabold text-[#182B26]">
                  Active Drop Order {activeOrder.orderCode}
                </span>
                <span className="rounded-full bg-[#FF632C]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FF632C]">
                  {activeStage.label}
                </span>
              </div>
              <p className="text-xs text-[#182B26]/70">
                {activeOrder.hostelName} • Est. saved ₹{activeOrder.totalSavings} •{" "}
                {activeOrder.pickupMode === "BUDDY"
                  ? "Buddy Pickup Active"
                  : "Self Pickup at Main Gate"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/track"
              className="rounded-full bg-[#103E36] px-4 py-2 text-xs font-bold text-[#FAF9F5] transition hover:opacity-90"
            >
              Live Track
            </Link>
            <Link
              href="/walksync"
              className="rounded-full bg-[#F2EFE6] px-4 py-2 text-xs font-bold text-[#103E36] transition hover:bg-[#e7e2d5]"
            >
              650m WalkSync
            </Link>
            <Link
              href="/buddy"
              className="rounded-full bg-[#C5F17D] px-4 py-2 text-xs font-bold text-[#103E36] transition hover:opacity-90"
            >
              Buddy QR
            </Link>
          </div>
        </section>
      )}

      {/* Budget Selection + Food Discovery Preview */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF632C]">
              <Wallet className="h-3.5 w-3.5" />
              Student Budget Filter
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#182B26]">
              Tonight&apos;s Campus Drop Menu
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {BUDGET_OPTIONS.map((opt) => {
              const active = budgetMax === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setBudgetMax(opt.value)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#103E36] text-[#C5F17D] shadow-xs"
                      : "border border-[#182B26]/12 bg-white text-[#182B26]/80 hover:bg-[#F2EFE6]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPreview.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>

        <div className="flex flex-col items-center justify-between gap-3 rounded-[22px] border border-[#182B26]/8 bg-white px-5 py-4 sm:flex-row">
          <div className="flex items-center gap-2.5 text-xs text-[#182B26]/75">
            <UtensilsCrossed className="h-4 w-4 text-[#FF632C]" />
            <span>
              Showing {filteredPreview.length} of {menuItems.length} pooled dishes
              {mcpMetadata ? ` • ${mcpMetadata.providerLabel}` : ""}
            </span>
          </div>
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#103E36] px-5 py-2.5 text-xs font-bold text-[#FAF9F5] transition hover:opacity-95"
          >
            Browse Full Menu &amp; Filters
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
