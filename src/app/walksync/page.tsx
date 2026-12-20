"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BellRing,
  Clock,
  Footprints,
  AlertTriangle,
  TimerReset,
  Navigation,
  QrCode,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { WalkSyncMapSvg } from "@/components/illustrations/WalkSyncMapSvg";
import {
  CAMPUS_CONTEXT,
  calculateWalkSync,
} from "@/lib/domain/campus-math";

export default function WalkSyncPage() {
  const {
    activeOrder,
    dropSlots,
    selectedDropSlotId,
    updateWalkingMins,
    markWalkStarted,
    runDemoAction,
    isMutating,
  } = useCampusStore();

  const activeSlot =
    activeOrder?.dropSlot ??
    dropSlots.find((s) => s.id === selectedDropSlotId) ??
    dropSlots[0];

  const [walkOverride, setWalkOverride] = useState<number | null>(null);
  const localWalkMins =
    walkOverride ?? activeOrder?.walkingMins ?? CAMPUS_CONTEXT.defaultWalkingMins;

  const tickKey = `${activeSlot?.etaMinutesFromNow ?? 24}-${activeSlot?.riderDelayMinutes ?? 0}`;
  const [tickState, setTickState] = useState<{ key: string; count: number }>({
    key: "",
    count: 0,
  });

  useEffect(() => {
    const id = setInterval(() => {
      setTickState((prev) => ({
        key: tickKey,
        count: prev.key === tickKey ? prev.count + 1 : 1,
      }));
    }, 1000);
    return () => clearInterval(id);
  }, [tickKey]);

  const tickSecs = tickState.key === tickKey ? tickState.count : 0;

  const baseEta = activeSlot?.etaMinutesFromNow ?? 24;
  const delayMins = activeSlot?.riderDelayMinutes ?? 0;

  const plan = calculateWalkSync(baseEta, delayMins, localWalkMins);

  // Live departure countdown in seconds
  const rawDepartureSecs = Math.max(0, plan.departureInMins * 60 - tickSecs);
  const depMins = Math.floor(rawDepartureSecs / 60);
  const depSecs = rawDepartureSecs % 60;

  function handleSliderChange(nextMins: number) {
    setWalkOverride(nextMins);
    if (activeOrder) {
      updateWalkingMins(activeOrder.id, nextMins);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C5F17D]/65 px-3 py-1 text-[11px] font-bold text-[#103E36]">
            650m Hostel-to-Gate Sync • Zero Gate Waiting
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#182B26] sm:text-3xl">
            WalkSync Coordinator
          </h1>
          <p className="mt-1 text-sm text-[#182B26]/70">
            Leave your BIT Deoghar hostel only when your walk duration matches the rider&apos;s gate arrival.
          </p>
        </div>

        {/* Delay Simulator Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isMutating}
            onClick={() =>
              runDemoAction("DELAY_RIDER", {
                orderId: activeOrder?.id,
                delayMinutes: delayMins === 6 ? 10 : 6,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF632C] px-4 py-2 text-xs font-bold text-[#FAF9F5] shadow-xs transition hover:bg-[#e85521] cursor-pointer"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            {delayMins > 0 ? "Increase Delay (+10m)" : "Simulate +6m Rider Delay"}
          </button>

          {delayMins > 0 && (
            <button
              type="button"
              disabled={isMutating}
              onClick={() =>
                runDemoAction("DELAY_RIDER", {
                  orderId: activeOrder?.id,
                  delayMinutes: 0,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-[#103E36]/20 bg-white px-4 py-2 text-xs font-bold text-[#103E36] cursor-pointer"
            >
              <TimerReset className="h-3.5 w-3.5" />
              Clear Delay
            </button>
          )}
        </div>
      </div>

      {/* Live Departure Notification Banner */}
      <motion.div
        key={`${plan.urgency}-${delayMins}-${localWalkMins}`}
        initial={{ opacity: 0.7, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex flex-col justify-between gap-4 rounded-[22px] p-4 sm:flex-row sm:items-center sm:px-6 ${
          plan.urgency === "LEAVE_NOW" || plan.urgency === "RIDER_AT_GATE"
            ? "bg-[#FF632C] text-[#FAF9F5]"
            : delayMins > 0
            ? "border-2 border-[#FF632C] bg-[#FFF4EE] text-[#182B26]"
            : "bg-[#C5F17D]/60 text-[#103E36]"
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              plan.urgency === "LEAVE_NOW" || plan.urgency === "RIDER_AT_GATE"
                ? "bg-[#FAF9F5]/20 text-[#FAF9F5]"
                : "bg-[#103E36] text-[#C5F17D]"
            }`}
          >
            <BellRing className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-sm font-extrabold">
              Departure Notification: {plan.headline}
            </p>
            <p className="mt-0.5 text-xs opacity-90">{plan.notificationText}</p>
          </div>
        </div>

        {activeOrder && !activeOrder.walkStartedAt && (
          <button
            type="button"
            disabled={isMutating}
            onClick={() => markWalkStarted(activeOrder.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold shadow-xs cursor-pointer ${
              plan.urgency === "LEAVE_NOW" || plan.urgency === "RIDER_AT_GATE"
                ? "bg-[#103E36] text-[#C5F17D]"
                : "bg-[#103E36] text-[#FAF9F5]"
            }`}
          >
            <Navigation className="h-3.5 w-3.5" />
            Start 650m Walk
          </button>
        )}
      </motion.div>

      {/* Interactive Campus Route SVG */}
      <WalkSyncMapSvg
        distanceMeters={plan.distanceMeters}
        walkingDurationMins={plan.walkingDurationMins}
        effectiveEtaMins={plan.effectiveEtaMins}
        riderDelayMins={plan.riderDelayMins}
        walkStarted={Boolean(activeOrder?.walkStartedAt)}
      />

      {/* Controls + Timing Cards */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Adjustable Walking Duration */}
        <div className="cd-card rounded-[24px] p-5 sm:p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F2EFE6] text-[#103E36]">
                <Footprints className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#182B26]">
                  Walking Duration (650m)
                </h2>
                <p className="text-xs text-[#182B26]/65">
                  {plan.walkingPaceLabel}
                </p>
              </div>
            </div>
            <span className="font-numeric rounded-full bg-[#103E36] px-3.5 py-1.5 text-sm font-extrabold text-[#C5F17D]">
              {localWalkMins} min
            </span>
          </div>

          <input
            type="range"
            aria-label="Adjust 650 metre hostel walking duration"
            min={CAMPUS_CONTEXT.minWalkingMins}
            max={CAMPUS_CONTEXT.maxWalkingMins}
            step={1}
            value={localWalkMins}
            onChange={(e) => handleSliderChange(Number(e.target.value))}
            className="w-full accent-[#FF632C] cursor-pointer"
          />

          <div className="flex justify-between font-numeric text-[11px] font-semibold text-[#182B26]/55">
            <span>5m (Jog / Brisk)</span>
            <span>8m (Standard)</span>
            <span>12m (Relaxed)</span>
          </div>
        </div>

        {/* Arrival Estimate & Departure Countdown */}
        <div className="cd-card grid gap-4 rounded-[24px] p-5 sm:grid-cols-2 sm:p-6 lg:col-span-6">
          <div className="rounded-2xl bg-[#FAF9F5] p-4 border border-[#182B26]/8">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#182B26]/55">
              Rider Gate Arrival (Est.)
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-numeric text-3xl font-extrabold text-[#182B26]">
                {plan.effectiveEtaMins}m
              </span>
              {plan.riderDelayMins > 0 && (
                <span className="font-numeric rounded-full bg-[#FF632C]/15 px-2 py-0.5 text-xs font-bold text-[#FF632C]">
                  +{plan.riderDelayMins}m delay
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#182B26]/65">
              {activeSlot?.riderName ?? "Vikram Kumar"} • BIT Main Gate
            </p>
          </div>

          <div className="rounded-2xl bg-[#103E36] p-4 text-[#FAF9F5]">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#C5F17D]">
              <Clock className="h-3 w-3" />
              Departure Countdown
            </span>
            <div className="mt-2 font-numeric text-3xl font-extrabold text-[#FAF9F5]">
              {rawDepartureSecs === 0
                ? "00:00"
                : `${String(depMins).padStart(2, "0")}:${String(
                    depSecs
                  ).padStart(2, "0")}`}
            </div>
            <p className="mt-1 text-xs text-[#FAF9F5]/75">
              {rawDepartureSecs === 0
                ? "Head out to Main Gate now"
                : `Leave hostel in ${plan.departureInMins} min`}
            </p>
          </div>
        </div>
      </div>

      {/* Buddy alternative callout */}
      <div className="flex flex-col items-start justify-between gap-3 rounded-[22px] border border-[#182B26]/10 bg-white px-5 py-4 sm:flex-row sm:items-center">
        <p className="text-xs text-[#182B26]/75">
          Can&apos;t walk 650m right now during lab or study hours? Authorize a friend at the gate with a single-use QR pass.
        </p>
        <Link
          href="/buddy"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F2EFE6] px-4 py-2 text-xs font-bold text-[#103E36] hover:bg-[#e7e1d2]"
        >
          <QrCode className="h-3.5 w-3.5 text-[#FF632C]" />
          Switch to Buddy Pickup
        </Link>
      </div>
    </div>
  );
}
