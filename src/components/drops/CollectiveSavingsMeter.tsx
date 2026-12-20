"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, Users, MapPin, Store, Volume2, VolumeX, Sparkles } from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import {
  COLLECTIVE_SAVINGS_MILESTONES,
  calculatePooledDeliveryFee,
} from "@/lib/domain/campus-math";
import { AnimatedPrice } from "@/components/motion/AnimatedPrice";
import { LiveCountdownText } from "@/components/motion/LiveCountdownText";

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // Ignore audio errors if blocked
  }
}

export function CollectiveSavingsMeter() {
  const {
    dropSlots,
    selectedDropSlotId,
    selectDropSlot,
    soundEnabled,
    setSoundEnabled,
  } = useCampusStore();

  const activeSlot =
    dropSlots.find((s) => s.id === selectedDropSlotId) ?? dropSlots[0];

  const baseStudents = activeSlot?.participantCount ?? 18;
  const [simulatedExtra, setSimulatedExtra] = useState(0);
  const displayStudents = Math.min(35, baseStudents + simulatedExtra);
  const progressPct = Math.min(100, Math.round((displayStudents / 30) * 100));

  const unlockedMilestone = [...COLLECTIVE_SAVINGS_MILESTONES]
    .reverse()
    .find((m) => displayStudents >= m.students);

  const estimatedPooledFee = calculatePooledDeliveryFee(
    displayStudents,
    activeSlot?.regularDeliveryFee ?? 49
  );
  const estimatedDeliverySavings =
    (activeSlot?.regularDeliveryFee ?? 49) - estimatedPooledFee;

  function handleSimulateJoin(delta: number) {
    setSimulatedExtra((prev) => {
      const next = Math.max(-baseStudents + 3, Math.min(30 - baseStudents + 4, prev + delta));
      if (soundEnabled && delta > 0) {
        playGentleChime();
      }
      return next;
    });
  }

  return (
    <section
      id="live-drop"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16"
    >
      <div className="cd-aubergine-card relative overflow-hidden rounded-[34px] p-6 sm:p-10">
        {/* Top Row: Headline + Sound Toggle + Slot Selector */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCD40] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#231937]">
              <Sparkles className="h-3.5 w-3.5 text-[#FF5937]" />
              Live CampusDrop Participation (Demo Milestones)
            </span>
            <h2 className="mt-3 font-poster text-[clamp(2.3rem,5vw,4rem)] leading-[0.95] text-white">
              THE MORE WE JOIN,
              <br />
              <span className="text-[#FFCD40]">THE MORE WE SAVE.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {dropSlots.map((slot) => {
              const selected = slot.id === activeSlot?.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => {
                    selectDropSlot(slot.id);
                    setSimulatedExtra(0);
                  }}
                  className={`min-h-[42px] rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                    selected
                      ? "bg-[#FF5937] text-white"
                      : "bg-white/10 text-white/80 hover:bg-white/20"
                  }`}
                >
                  {slot.label.split(" ").slice(0, 2).join(" ")} • ₹
                  {slot.pooledDeliveryFee}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              aria-label={soundEnabled ? "Mute milestone chime" : "Enable milestone chime"}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 text-xs font-semibold text-white/85 hover:bg-white/10 cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#BDEB87]" />
              ) : (
                <VolumeX className="h-4 w-4 text-white/60" />
              )}
              <span className="hidden sm:inline">
                {soundEnabled ? "Chime On" : "Sound Off"}
              </span>
            </button>
          </div>
        </div>

        {/* Telemetry Strip */}
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl bg-white/8 p-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E9DDF8]/75">
              <Users className="h-3.5 w-3.5 text-[#FFCD40]" />
              Participating Students
            </span>
            <AnimatedPrice
              value={displayStudents}
              prefix=""
              suffix=" joined"
              className="mt-1 block text-2xl font-extrabold text-white"
            />
          </div>

          <div className="rounded-2xl bg-white/8 p-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E9DDF8]/75">
              <Clock className="h-3.5 w-3.5 text-[#FF5937]" />
              Order Cutoff
            </span>
            <div className="mt-1 text-2xl font-extrabold text-[#FFCD40]">
              <LiveCountdownText
                slotId={activeSlot?.id ?? "default"}
                cutoffMinutes={activeSlot?.cutoffMinutesFromNow ?? 18}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-white/8 p-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E9DDF8]/75">
              <Store className="h-3.5 w-3.5 text-[#BDEB87]" />
              Partner Kitchens
            </span>
            <div className="mt-1 font-support text-sm font-bold text-white">
              5 Deoghar Kitchens
            </div>
          </div>

          <div className="rounded-2xl bg-white/8 p-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E9DDF8]/75">
              <MapPin className="h-3.5 w-3.5 text-[#FF5937]" />
              Drop Destination
            </span>
            <div className="mt-1 font-support text-sm font-bold text-white">
              BIT Main Gate (650m)
            </div>
          </div>

          <div className="rounded-2xl bg-[#BDEB87] p-4 text-[#231937]">
            <span className="text-[11px] font-extrabold uppercase tracking-wider">
              Est. Delivery Saved
            </span>
            <AnimatedPrice
              value={estimatedDeliverySavings}
              suffix="/student"
              className="mt-1 block text-2xl font-extrabold"
            />
          </div>
        </div>

        {/* Animated Collective Savings Milestone Progress Bar */}
        <div className="mt-7 rounded-3xl bg-[#191128] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#E9DDF8]/75">
                Configurable Milestone Preview (Estimated Potential Savings)
              </p>
              <p className="mt-0.5 text-sm font-bold text-white">
                {unlockedMilestone
                  ? `${unlockedMilestone.label} Milestone Reached → Up to ₹${unlockedMilestone.potentialSavings} potential pooled savings`
                  : "Pool orders to unlock collective delivery tiers"}
              </p>
            </div>

            {unlockedMilestone && (
              <motion.span
                key={unlockedMilestone.students}
                initial={{ scale: 0.75, rotate: -6 }}
                animate={{ scale: 1, rotate: -2 }}
                transition={{ type: "spring", stiffness: 320, damping: 16 }}
                className="rounded-full bg-[#FFCD40] px-4 py-1.5 font-numeric text-xs font-extrabold text-[#231937] shadow-md"
              >
                ★ Tier Unlocked: ₹{unlockedMilestone.potentialSavings} Potential
              </motion.span>
            )}
          </div>

          {/* Progress Track */}
          <div className="relative mt-5 h-4 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}
              className="h-full rounded-full bg-gradient-to-r from-[#FF5937] via-[#FFCD40] to-[#BDEB87]"
            />
          </div>

          {/* Milestone Nodes */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {COLLECTIVE_SAVINGS_MILESTONES.map((m) => {
              const reached = displayStudents >= m.students;
              return (
                <div
                  key={m.students}
                  className={`rounded-2xl border p-3 transition ${
                    reached
                      ? "border-[#BDEB87]/50 bg-[#BDEB87]/15 text-white"
                      : "border-white/10 bg-white/5 text-white/55"
                  }`}
                >
                  <div className="font-numeric text-xs font-extrabold">
                    {m.label}
                  </div>
                  <div
                    className={`font-numeric text-sm font-bold ${
                      reached ? "text-[#BDEB87]" : "text-white/60"
                    }`}
                  >
                    ₹{m.potentialSavings} potential
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Demo Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
            <span className="text-[#E9DDF8]/75">
              Note: Previewing milestones simulates crowd size without altering confirmed checkout amounts.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSimulateJoin(-5)}
                className="min-h-[38px] rounded-full border border-white/20 px-3.5 py-1.5 font-bold text-white hover:bg-white/10 cursor-pointer"
              >
                -5 Students
              </button>
              <button
                type="button"
                onClick={() => handleSimulateJoin(5)}
                className="min-h-[38px] rounded-full bg-[#FF5937] px-4 py-1.5 font-bold text-white hover:bg-[#e84b2b] cursor-pointer"
              >
                +5 Students Join
              </button>
              {simulatedExtra !== 0 && (
                <button
                  type="button"
                  onClick={() => setSimulatedExtra(0)}
                  className="min-h-[38px] rounded-full bg-white/10 px-3 py-1.5 font-semibold text-[#FFCD40] cursor-pointer"
                >
                  Reset ({baseStudents})
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
