"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Play,
  RotateCcw,
  TimerReset,
  AlertTriangle,
  X,
  QrCode,
  MapPin,
  Sparkles,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { ORDER_STAGES, getStageIndex } from "@/lib/domain/campus-math";

export function JudgeDemoBar() {
  const {
    demoPanelOpen,
    setDemoPanelOpen,
    activeOrder,
    runDemoAction,
    isMutating,
  } = useCampusStore();

  const stageIdx = activeOrder ? getStageIndex(activeOrder.status) : 0;
  const currentStage = ORDER_STAGES[stageIdx];
  const delayMins = activeOrder?.dropSlot?.riderDelayMinutes ?? 0;

  return (
    <AnimatePresence>
      {demoPanelOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-20 left-3 right-3 z-50 mx-auto max-w-xl rounded-[28px] border-2 border-[#FFCD40] bg-[#231937] p-4 text-white shadow-2xl md:bottom-6 md:left-auto md:right-6 md:w-[440px]"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCD40] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#231937]">
                <Sparkles className="h-3 w-3 text-[#FF5937]" />
                Deterministic Demo Studio
              </span>
              <h3 className="mt-1.5 font-poster text-xl tracking-wide">
                JUDGE SIMULATION CONTROLS
              </h3>
              <p className="text-[11px] text-[#E9DDF8]/75">
                Local SQLite &amp; Simulated Swiggy MCP Sandbox — no live orders.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close Demo Studio"
              onClick={() => setDemoPanelOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 rounded-2xl bg-[#191128] p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#E9DDF8]/75">
                Active Order:{" "}
                <strong className="font-numeric text-white">
                  {activeOrder?.orderCode ?? "None"}
                </strong>
              </span>
              <span className="rounded-full bg-[#FF5937] px-2.5 py-0.5 font-bold text-white">
                {currentStage.label} ({stageIdx + 1}/6)
              </span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isMutating || stageIdx >= ORDER_STAGES.length - 1}
              onClick={() =>
                runDemoAction("ADVANCE_STAGE", { orderId: activeOrder?.id })
              }
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#FF5937] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#e84b2b] disabled:opacity-45 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Next Stage
            </button>

            <button
              type="button"
              disabled={isMutating}
              onClick={() =>
                runDemoAction("DELAY_RIDER", {
                  orderId: activeOrder?.id,
                  delayMinutes: delayMins > 0 ? 0 : 5,
                })
              }
              className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                delayMins > 0
                  ? "bg-[#BDEB87] text-[#231937]"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {delayMins > 0 ? (
                <>
                  <TimerReset className="h-3.5 w-3.5" />
                  Clear +5m Delay
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3.5 w-3.5 text-[#FFCD40]" />
                  Simulate +5m Delay
                </>
              )}
            </button>

            <Link
              href="/walksync"
              onClick={() => setDemoPanelOpen(false)}
              className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/15"
            >
              <MapPin className="h-3.5 w-3.5 text-[#FFCD40]" />
              WalkSync
            </Link>

            <Link
              href="/buddy"
              onClick={() => setDemoPanelOpen(false)}
              className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/15"
            >
              <QrCode className="h-3.5 w-3.5 text-[#BDEB87]" />
              Buddy QR Pass
            </Link>
          </div>

          <button
            type="button"
            disabled={isMutating}
            onClick={() => runDemoAction("RESET")}
            className="mt-2.5 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 py-2 text-xs font-semibold text-[#E9DDF8] hover:bg-white/10 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset BIT Deoghar Demo State
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
