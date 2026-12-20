"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  DatabaseZap,
  RotateCcw,
  Sparkles,
  User,
  Bike,
  BarChart3,
  PlugZap,
  RefreshCw,
  LogIn,
  Play,
  EyeOff,
} from "lucide-react";
import { useCampusStore, type DemoRole } from "@/store/useCampusStore";

const DEMO_STEPS = [
  {
    step: 1,
    title: "Create a student order",
    route: "/discover",
    role: "STUDENT" as DemoRole,
    hint: "Add a dish from Menu Book or load sample scenario below.",
  },
  {
    step: 2,
    title: "Show participation increasing",
    route: "/#live-drop",
    role: "STUDENT" as DemoRole,
    hint: "Watch pooled fee drop as BIT Deoghar students join.",
  },
  {
    step: 3,
    title: "Consolidate compatible orders",
    route: "/operations/drops",
    role: "OPERATIONS" as DemoRole,
    hint: "Runs capacity-bounded batch grouping by kitchen & slot.",
    autoAction: "CONSOLIDATE" as const,
  },
  {
    step: 4,
    title: "Assign a rider",
    route: "/operations",
    role: "OPERATIONS" as DemoRole,
    hint: "Batches receive simulated delivery partners.",
  },
  {
    step: 5,
    title: "Switch to Delivery Partner view",
    route: "/rider",
    role: "RIDER" as DemoRole,
    hint: "High-contrast mobile-first rider console.",
  },
  {
    step: 6,
    title: "Start delivery",
    route: "/rider",
    role: "RIDER" as DemoRole,
    hint: "Tap Accept → Pickup → Start Delivery on the active batch.",
    autoAction: "ADVANCE_TO_DISPATCHED" as const,
  },
  {
    step: 7,
    title: "Simulate a 5-minute delay",
    route: "/rider",
    role: "RIDER" as DemoRole,
    hint: "Updates rider ETA & broadcasts +5m delay live.",
    autoAction: "DELAY_5M" as const,
  },
  {
    step: 8,
    title: "Show updated WalkSync notification",
    route: "/walksync",
    role: "STUDENT" as DemoRole,
    hint: "Departure shifts from 8:49 PM → 8:54 PM automatically.",
  },
  {
    step: 9,
    title: "Mark student ready",
    route: "/track",
    role: "STUDENT" as DemoRole,
    hint: "Marks active student AT GATE, synced to Rider Manifest.",
    autoAction: "MARK_READY" as const,
  },
  {
    step: 10,
    title: "Verify pickup QR",
    route: "/rider/scan",
    role: "RIDER" as DemoRole,
    hint: "Scan or simulate gate QR verification (single-use lock).",
  },
  {
    step: 11,
    title: "Show successful collection",
    route: "/track",
    role: "STUDENT" as DemoRole,
    hint: "Student order & rider manifest reflect collection.",
    autoAction: "REDEEM_OR_COLLECT" as const,
  },
  {
    step: 12,
    title: "Open Operations & Unit Economics",
    route: "/operations/analytics",
    role: "OPERATIONS" as DemoRole,
    hint: "Review fulfilment savings & interactive financial model.",
  },
];

export function JudgeDemoBar() {
  const router = useRouter();
  const {
    demoPanelOpen,
    setDemoPanelOpen,
    demoRole,
    setDemoRole,
    demoStep,
    setDemoStep,
    activeOrder,
    batches,
    mcpMetadata,
    mcpAddresses,
    testMcpConnection,
    refreshMcpMenu,
    setMcpMode,
    selectMcpAddress,
    runDemoAction,
    updateReadinessStatus,
    performRiderBatchAction,
    isMutating,
  } = useCampusStore();

  const currentStepObj =
    DEMO_STEPS.find((s) => s.step === demoStep) ?? DEMO_STEPS[0];

  function switchRole(role: DemoRole, targetRoute?: string) {
    setDemoRole(role);
    if (targetRoute) {
      router.push(targetRoute);
      return;
    }
    if (role === "STUDENT") router.push("/");
    if (role === "RIDER") router.push("/rider");
    if (role === "OPERATIONS") router.push("/operations");
  }

  async function executeStep(stepIndex: number) {
    const clamped = Math.max(1, Math.min(12, stepIndex));
    const target = DEMO_STEPS[clamped - 1];
    setDemoStep(clamped);
    setDemoRole(target.role);

    const activeBatch =
      batches.find((b) => b.status !== "COMPLETED") ?? batches[0];

    if (target.autoAction === "CONSOLIDATE") {
      await runDemoAction("CONSOLIDATE");
    } else if (target.autoAction === "ADVANCE_TO_DISPATCHED") {
      if (activeBatch && activeBatch.status === "PENDING") {
        await performRiderBatchAction(activeBatch.id, "ACCEPT_BATCH");
      }
      if (activeBatch && ["PENDING", "ACCEPTED"].includes(activeBatch.status)) {
        await performRiderBatchAction(activeBatch.id, "CONFIRM_PICKUP");
      }
      if (
        activeBatch &&
        ["PENDING", "ACCEPTED", "PICKED_UP"].includes(activeBatch.status)
      ) {
        await performRiderBatchAction(activeBatch.id, "START_DELIVERY");
      }
    } else if (target.autoAction === "DELAY_5M") {
      await runDemoAction("DELAY_RIDER", {
        orderId: activeOrder?.id,
        delayMinutes: 5,
      });
    } else if (target.autoAction === "MARK_READY" && activeOrder) {
      await updateReadinessStatus(activeOrder.id, "AT_GATE");
    } else if (target.autoAction === "REDEEM_OR_COLLECT" && activeOrder) {
      await runDemoAction("SET_STAGE", {
        orderId: activeOrder.id,
        stage: "COLLECTED",
      });
    }

    router.push(target.route);
  }

  return (
    <AnimatePresence>
      {demoPanelOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.22 }}
          className="fixed bottom-20 left-3 right-3 z-50 mx-auto max-w-xl rounded-[28px] border-2 border-[#FFCD40] bg-[#231937] p-4 text-white shadow-2xl md:bottom-6 md:left-auto md:right-6 md:w-[460px]"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCD40] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#231937]">
                  <Sparkles className="h-3 w-3 text-[#FF5937]" />
                  Simulation Status: Active
                </span>
                <span className="rounded-full bg-[#BDEB87] px-2 py-0.5 text-[10px] font-extrabold text-[#231937]">
                  90–120s Demo
                </span>
              </div>
              <h3 className="mt-1 font-poster text-xl tracking-wide">
                JUDGE DEMONSTRATION CONTROLLER
              </h3>
              <p className="text-[10px] text-[#E9DDF8]/75">
                BIT Mesra Deoghar • 650m • 9m walk + 2m buffer • 9:00 PM → 8:49 PM (+5m → 8:54 PM)
              </p>
            </div>
            <button
              type="button"
              aria-label="Hide Demo Controls"
              onClick={() => setDemoPanelOpen(false)}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 text-[10px] font-bold text-white hover:bg-white/20 cursor-pointer"
            >
              <EyeOff className="h-3.5 w-3.5" />
              Hide
            </button>
          </div>

          {/* Demo Role Switcher */}
          <div className="mt-3">
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#E9DDF8]/70">
              Switch Demo Interface (Shared SQLite State)
            </p>
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#191128] p-1">
              {(
                [
                  { id: "STUDENT", label: "Student", icon: User },
                  { id: "RIDER", label: "Rider", icon: Bike },
                  { id: "OPERATIONS", label: "Operations", icon: BarChart3 },
                ] as const
              ).map((r) => {
                const Icon = r.icon;
                const active = demoRole === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => switchRole(r.id)}
                    className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      active
                        ? "bg-[#FF5937] text-white"
                        : "text-white/75 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 12-Step Guided Walkthrough */}
          <div className="mt-3 rounded-2xl bg-[#191128] p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-numeric font-extrabold text-[#FFCD40]">
                Step {currentStepObj.step} / 12
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-[#BDEB87]">
                {currentStepObj.role}
              </span>
            </div>
            <p className="mt-1 font-support text-sm font-bold text-white">
              {currentStepObj.title}
            </p>
            <p className="mt-0.5 text-[11px] text-[#E9DDF8]/75">
              {currentStepObj.hint}
            </p>
          </div>

          {/* Controls: Start Demo, Previous View, Next Step, Load Sample Scenario, Reset Demo */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isMutating}
              onClick={async () => {
                await runDemoAction("RESET_DEMO_ONLY");
                await executeStep(1);
              }}
              className="col-span-2 flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#FFCD40] px-3 py-2 text-xs font-extrabold text-[#231937] hover:opacity-95 disabled:opacity-45 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 text-[#FF5937]" />
              Start Demo (Step 1: BIT Deoghar Scenario)
            </button>

            <button
              type="button"
              disabled={isMutating || demoStep <= 1}
              onClick={() => executeStep(demoStep - 1)}
              className="flex min-h-[42px] items-center justify-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous View
            </button>

            <button
              type="button"
              disabled={isMutating}
              onClick={() =>
                executeStep(demoStep >= 12 ? 1 : demoStep + 1)
              }
              className="flex min-h-[42px] items-center justify-center gap-1 rounded-xl bg-[#FF5937] px-3 py-2 text-xs font-bold text-white hover:bg-[#e84b2b] disabled:opacity-45 cursor-pointer"
            >
              {demoStep >= 12 ? "Restart Step 1" : "Next Step"}
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              disabled={isMutating}
              onClick={() => {
                setDemoStep(1);
                runDemoAction("LOAD_SAMPLE_SCENARIO");
              }}
              className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#BDEB87] px-3 py-2 text-xs font-extrabold text-[#231937] cursor-pointer"
            >
              <DatabaseZap className="h-3.5 w-3.5" />
              Load Sample Scenario
            </button>

            <button
              type="button"
              disabled={isMutating}
              onClick={() => {
                setDemoStep(1);
                runDemoAction("RESET_DEMO_ONLY");
              }}
              className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-white/20 px-3 py-2 text-xs font-bold text-[#E9DDF8] hover:bg-white/10 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo
            </button>
          </div>

          {/* Non-Intrusive Swiggy MCP Data Source Indicator */}
          <div className="mt-3 rounded-2xl border border-white/12 bg-[#191128] p-3 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#E9DDF8]/80">
                <PlugZap className="h-3.5 w-3.5 text-[#FFCD40]" />
                Data Source
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                  mcpMetadata?.connectionStatus === "MCP_CONNECTED"
                    ? "bg-[#BDEB87] text-[#231937]"
                    : mcpMetadata?.connectionStatus === "AUTH_REQUIRED"
                    ? "bg-[#FFCD40] text-[#231937]"
                    : mcpMetadata?.connectionStatus === "SIMULATED_DATA"
                    ? "bg-[#E9DDF8] text-[#231937]"
                    : "bg-[#FF5937] text-white"
                }`}
              >
                {mcpMetadata?.statusLabel ?? "Simulated Data"}
              </span>
            </div>

            {mcpAddresses.length > 0 && (
              <select
                aria-label="Select Swiggy delivery address"
                value={mcpMetadata?.selectedAddressId ?? ""}
                onChange={(e) => {
                  const chosen = mcpAddresses.find(
                    (a) => a.id === e.target.value
                  );
                  if (chosen) {
                    selectMcpAddress(chosen.id, chosen.addressLine);
                  }
                }}
                className="mt-2 w-full rounded-xl bg-white/10 px-2.5 py-1.5 text-[11px] text-white"
              >
                {mcpAddresses.map((addr) => (
                  <option
                    key={addr.id}
                    value={addr.id}
                    className="bg-[#231937] text-white"
                  >
                    {addr.addressCategory ? `[${addr.addressCategory}] ` : ""}
                    {addr.addressLine}
                  </option>
                ))}
              </select>
            )}

            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <a
                href="/api/mcp/auth/login"
                className="flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-[#FF5937] px-2 font-bold text-white hover:bg-[#e84b2b]"
              >
                <LogIn className="h-3 w-3" />
                Connect Swiggy
              </a>
              <button
                type="button"
                disabled={isMutating}
                onClick={() => testMcpConnection()}
                className="flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-white/10 px-2 font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                Test Connection
              </button>
              <button
                type="button"
                disabled={isMutating}
                onClick={() => refreshMcpMenu()}
                className="flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-white/10 px-2 font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                Refresh Menu
              </button>
              <button
                type="button"
                disabled={isMutating}
                onClick={() => setMcpMode("simulation")}
                className="flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-white/10 px-2 font-semibold text-[#FFCD40] hover:bg-white/20 cursor-pointer"
              >
                Switch to Demo Mode
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
