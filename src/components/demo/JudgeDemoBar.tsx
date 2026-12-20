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
          className="fixed bottom-20 left-3 right-3 z-40 mx-auto max-w-xl rounded-[24px] border border-[#C5F17D]/40 bg-[#103E36] p-4 text-[#FAF9F5] shadow-2xl md:bottom-6 md:left-auto md:right-6 md:w-[440px]"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C5F17D] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#103E36]">
                <Sparkles className="h-3 w-3" />
                Deterministic Demo Mode (&lt;2 min)
              </span>
              <h3 className="mt-1.5 font-display text-sm font-bold">
                Judge Simulation Studio
              </h3>
              <p className="text-[11px] text-[#FAF9F5]/75">
                All actions run against local SQLite &amp; Swiggy MCP Sandbox. No real orders or payments.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close Judge Demo Mode"
              onClick={() => setDemoPanelOpen(false)}
              className="rounded-full bg-white/10 p-1.5 text-[#FAF9F5] hover:bg-white/20 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 rounded-xl bg-[#0B2E28] p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#FAF9F5]/70">
                Active Order:{" "}
                <strong className="font-numeric text-[#FAF9F5]">
                  {activeOrder?.orderCode ?? "None"}
                </strong>
              </span>
              <span className="rounded-full bg-[#FF632C]/20 px-2.5 py-0.5 font-semibold text-[#FF632C]">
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
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FF632C] px-3 py-2.5 text-xs font-bold text-[#FAF9F5] transition hover:bg-[#e85521] disabled:opacity-45 cursor-pointer"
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
                  delayMinutes: delayMins > 0 ? 0 : 6,
                })
              }
              className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                delayMins > 0
                  ? "bg-[#C5F17D] text-[#103E36]"
                  : "bg-white/10 text-[#FAF9F5] hover:bg-white/20"
              }`}
            >
              {delayMins > 0 ? (
                <>
                  <TimerReset className="h-3.5 w-3.5" />
                  Clear +6m Delay
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3.5 w-3.5 text-[#C5F17D]" />
                  Simulate +6m Delay
                </>
              )}
            </button>

            <Link
              href="/walksync"
              onClick={() => setDemoPanelOpen(false)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/15"
            >
              <MapPin className="h-3.5 w-3.5 text-[#C5F17D]" />
              Open WalkSync
            </Link>

            <Link
              href="/buddy"
              onClick={() => setDemoPanelOpen(false)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/15"
            >
              <QrCode className="h-3.5 w-3.5 text-[#C5F17D]" />
              Buddy QR Pass
            </Link>
          </div>

          <button
            type="button"
            disabled={isMutating}
            onClick={() => runDemoAction("RESET")}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 py-2 text-xs font-semibold text-[#FAF9F5]/85 hover:bg-white/10 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset BIT Deoghar Demo State
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
