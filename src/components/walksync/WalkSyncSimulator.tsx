"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AlertTriangle,
  BellRing,
  Clock,
  Footprints,
  TimerReset,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import {
  CAMPUS_CONTEXT,
  calculateWalkSyncClockTimes,
} from "@/lib/domain/campus-math";
import { CampusRouteAnimation } from "./CampusRouteAnimation";

gsap.registerPlugin(ScrollTrigger);

const WALKSYNC_STEPS = [
  {
    step: "STEP 1",
    title: "The student places an order.",
    detail:
      "You join the 9:00 PM CampusDrop from your hostel room with independent payment.",
  },
  {
    step: "STEP 2",
    title: "The restaurant prepares the food.",
    detail:
      "Deoghar partner kitchens cook and bundle campus orders together.",
  },
  {
    step: "STEP 3",
    title: "The rider approaches the campus.",
    detail:
      "One consolidated rider travels toward BIT Mesra, Deoghar Main Gate.",
  },
  {
    step: "STEP 4",
    title: "WalkSync calculates departure time.",
    detail:
      "Using 650m distance, your 9-min walk & 2-min buffer, departure locks to 8:49 PM.",
  },
  {
    step: "STEP 5",
    title: "The student receives a departure notification.",
    detail:
      "If traffic delays the rider by +5 min, departure shifts automatically to 8:54 PM.",
  },
  {
    step: "STEP 6",
    title: "Both arrive at the main gate.",
    detail:
      "Zero waiting outside the gate in the dark—smooth instant handoff.",
  },
];

export function WalkSyncSimulator() {
  const { activeOrder, updateWalkingMins, runDemoAction } = useCampusStore();

  const [walkingMins, setWalkingMins] = useState<number>(
    CAMPUS_CONTEXT.defaultWalkingMins
  );
  const [prepBufferMins] = useState(CAMPUS_CONTEXT.defaultPrepBufferMins);
  const [riderOffsetMins, setRiderOffsetMins] = useState(0); // 0 => 9:00 PM baseline
  const [localDelayMins, setLocalDelayMins] = useState(0);
  const [activeStep, setActiveStep] = useState(3);

  // Sync live delay from backend DropSlot when rider updates ETA
  const delayMins = activeOrder?.dropSlot?.riderDelayMinutes ?? localDelayMins;
  const alreadyWalking =
    activeOrder?.readinessStatus === "WALKING" ||
    activeOrder?.readinessStatus === "LEAVING_HOSTEL" ||
    activeOrder?.readinessStatus === "AT_GATE" ||
    Boolean(activeOrder?.walkStartedAt);

  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-walk-step]");
      cards.forEach((card, idx) => {
        ScrollTrigger.create({
          trigger: card,
          start: "top 68%",
          end: "bottom 42%",
          onEnter: () => setActiveStep(idx),
          onEnterBack: () => setActiveStep(idx),
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const { riderEtaClock, departureClock } = calculateWalkSyncClockTimes(
    21, // 9:00 PM baseline
    riderOffsetMins,
    walkingMins,
    prepBufferMins,
    delayMins
  );

  function handleWalkChange(next: number) {
    setWalkingMins(next);
    if (activeOrder) {
      updateWalkingMins(activeOrder.id, next);
    }
  }

  function toggleFiveMinDelay() {
    const next = delayMins === 5 ? 0 : 5;
    setLocalDelayMins(next);
    setActiveStep(4);
    if (activeOrder) {
      runDemoAction("DELAY_RIDER", {
        orderId: activeOrder.id,
        delayMinutes: next,
      });
    }
  }

  return (
    <section
      ref={sectionRef}
      id="walksync-story"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16"
    >
      <div className="mb-8 max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCD40] px-3 py-1 text-xs font-extrabold text-[#231937]">
          <Footprints className="h-3.5 w-3.5 text-[#FF5937]" />
          WalkSync • 650m Smart Gate Coordination
        </span>
        <h2 className="mt-2 font-poster text-[clamp(2.3rem,5vw,4.1rem)] leading-[0.94] text-[#231937]">
          STOP WAITING.
          <br />
          <span className="text-[#FF5937]">START WALKING</span>
          <br />
          AT THE RIGHT TIME.
        </h2>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Sticky Animated Campus Map + Interactive 8:49 PM -> 8:54 PM Simulator */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-7">
          <CampusRouteAnimation
            activeStep={activeStep}
            distanceMeters={650}
            walkingMins={walkingMins}
            riderEtaClock={riderEtaClock}
            departureClock={departureClock}
            delayMins={delayMins}
          />

          {/* Interactive WalkSync Parameters & +5 min Delay Demo */}
          <div className="cd-card rounded-[28px] p-5 sm:p-6 space-y-5">
            {/* Live Departure Alert */}
            <div
              className={`flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center ${
                delayMins > 0
                  ? "border-2 border-[#FF5937] bg-[#FFF5DE] text-[#231937]"
                  : "bg-[#BDEB87]/65 text-[#231937]"
              }`}
            >
              <div className="flex items-start gap-3">
                <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5937]" />
                <div>
                  <p className="font-support text-sm font-extrabold">
                    {alreadyWalking
                      ? delayMins > 0
                        ? `Already Walking • Rider ETA shifted +${delayMins}m to ${riderEtaClock}`
                        : `En Route to Main Gate • Rider ETA ${riderEtaClock}`
                      : delayMins > 0
                      ? `Delay Recalculated (+${delayMins} min): Leave at ${departureClock}`
                      : `Leave Hostel at ${departureClock} (Rider ETA ${riderEtaClock})`}
                  </p>
                  <p className="text-xs text-[#20172E]/75">
                    {alreadyWalking
                      ? "You're already walking the 650m path—continue comfortably to the Main Gate handoff zone."
                      : `650m walk (${walkingMins} min) + ${prepBufferMins} min buffer = ${
                          walkingMins + prepBufferMins
                        } min lead time.`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleFiveMinDelay}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold shadow-sm transition cursor-pointer ${
                  delayMins === 5
                    ? "bg-[#231937] text-[#FFCD40]"
                    : "bg-[#FF5937] text-white hover:bg-[#e84b2b]"
                }`}
              >
                {delayMins === 5 ? (
                  <>
                    <TimerReset className="h-4 w-4" />
                    Reset to 8:49 PM
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4" />
                    Simulate 5-minute delay
                  </>
                )}
              </button>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl bg-[#FFF5DE] p-3">
                <span className="text-[10px] font-bold uppercase text-[#20172E]/60">
                  Distance
                </span>
                <p className="font-numeric text-base font-extrabold text-[#231937]">
                  650 metres
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF5DE] p-3">
                <span className="text-[10px] font-bold uppercase text-[#20172E]/60">
                  Prep Buffer
                </span>
                <p className="font-numeric text-base font-extrabold text-[#231937]">
                  {prepBufferMins} mins
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF5DE] p-3">
                <span className="text-[10px] font-bold uppercase text-[#20172E]/60">
                  Rider ETA
                </span>
                <p className="font-numeric text-base font-extrabold text-[#FF5937]">
                  {riderEtaClock}
                </p>
              </div>
              <div className="rounded-2xl bg-[#231937] p-3 text-white">
                <span className="text-[10px] font-bold uppercase text-[#FFCD40]">
                  Departure Time
                </span>
                <p className="font-numeric text-base font-extrabold text-[#BDEB87]">
                  {departureClock}
                </p>
              </div>
            </div>

            {/* Interactive Sliders */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-bold text-[#231937]">
                <span className="flex justify-between">
                  <span>Walking Duration</span>
                  <span className="font-numeric text-[#FF5937]">
                    {walkingMins} mins
                  </span>
                </span>
                <input
                  type="range"
                  min={5}
                  max={14}
                  value={walkingMins}
                  onChange={(e) => handleWalkChange(Number(e.target.value))}
                  className="mt-2 w-full accent-[#FF5937] cursor-pointer"
                />
              </label>

              <label className="block text-xs font-bold text-[#231937]">
                <span className="flex justify-between">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Adjust Rider ETA
                  </span>
                  <span className="font-numeric text-[#231937]">
                    {riderEtaClock}
                  </span>
                </span>
                <input
                  type="range"
                  min={-15}
                  max={20}
                  step={1}
                  value={riderOffsetMins}
                  onChange={(e) => setRiderOffsetMins(Number(e.target.value))}
                  className="mt-2 w-full accent-[#231937] cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right: 6-Step Scroll Storytelling Cards */}
        <div className="space-y-4 lg:col-span-5">
          {WALKSYNC_STEPS.map((item, idx) => {
            const active = activeStep === idx;
            return (
              <button
                key={item.step}
                type="button"
                data-walk-step
                onClick={() => setActiveStep(idx)}
                className={`w-full rounded-[24px] border p-5 text-left transition-all cursor-pointer ${
                  active
                    ? "border-[#231937] bg-[#231937] text-white shadow-xl"
                    : "border-[#231937]/12 bg-white text-[#231937] hover:bg-[#E9DDF8]/45"
                }`}
              >
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 font-numeric text-[10px] font-extrabold ${
                    active
                      ? "bg-[#FFCD40] text-[#231937]"
                      : "bg-[#FFF5DE] text-[#FF5937]"
                  }`}
                >
                  {item.step}
                </span>
                <h3 className="mt-2 font-support text-base font-extrabold">
                  {item.title}
                </h3>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    active ? "text-[#E9DDF8]/85" : "text-[#20172E]/70"
                  }`}
                >
                  {item.detail}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
