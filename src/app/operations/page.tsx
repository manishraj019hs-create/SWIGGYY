"use client";

import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ArrowRight, Layers, ShieldAlert } from "lucide-react";
import { OperationsShell } from "@/components/operations/OperationsShell";
import { useCampusStore } from "@/store/useCampusStore";
import { AnimatedPrice } from "@/components/motion/AnimatedPrice";

export default function OperationsOverviewPage() {
  const {
    orders,
    dropSlots,
    riders,
    batches,
    consolidateOrders,
    isMutating,
  } = useCampusStore();

  const totalOrders = orders.length;
  const activeDrops = dropSlots.filter((s) => s.status !== "COMPLETED").length;
  const participatingStudents = dropSlots.reduce(
    (s, d) => s + d.participantCount,
    0
  );
  const activeRiders = riders.filter((r) => r.status !== "OFFLINE").length;
  const totalBatches = batches.length;
  const gov = orders.reduce((s, o) => s + o.finalPayable, 0);
  const studentSavings = orders.reduce((s, o) => s + o.totalSavings, 0);
  const collectedCount = orders.filter((o) => o.status === "COLLECTED").length;
  const collectionSuccessRate =
    totalOrders > 0 ? Math.round((collectedCount / totalOrders) * 100) : 0;
  const avgWaitTime = 2.4; // Simulated average WalkSync gate wait in minutes
  const estFulfilmentSavings = Math.max(0, (totalOrders - totalBatches) * 36);

  const windowChartData = dropSlots.map((slot) => ({
    name: slot.label.split(" ").slice(0, 2).join(" "),
    "Pooled Students": slot.participantCount,
    "Live DB Orders": orders.filter((o) => o.dropSlotId === slot.id).length,
  }));

  return (
    <OperationsShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#BDEB87] px-3 py-1 text-xs font-extrabold text-[#231937]">
              Shared Database Telemetry (Simulated Campus Sandbox)
            </span>
            <h1 className="mt-2 font-poster text-3xl text-[#231937] sm:text-4xl">
              SWIGGY OPERATIONS OVERVIEW
            </h1>
            <p className="text-xs text-[#20172E]/70">
              Live BIT Mesra, Deoghar drop consolidation, rider dispatch, and student affordability metrics.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isMutating}
              onClick={() => consolidateOrders({ maxCapacity: 8 })}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FF5937] px-5 py-2 text-xs font-bold text-white shadow-sm cursor-pointer"
            >
              <Layers className="h-4 w-4" />
              Consolidate Unassigned Orders
            </button>
            <Link
              href="/operations/analytics"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#231937] px-5 py-2 text-xs font-bold text-[#FFCD40]"
            >
              Unit Economics Simulator
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-[#231937]/12 bg-white px-4 py-2.5 text-xs text-[#20172E]/80">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#FF5937]" />
          <span>
            All operational figures reflect live local SQLite records and simulated BIT Deoghar drop participation — never actual Swiggy production metrics.
          </span>
        </div>

        {/* 10 Required Top Metrics (Measured DB vs Simulated vs Projected clearly separated) */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {[
            { label: "Total Orders", tag: "Measured DB", value: totalOrders, prefix: "" },
            { label: "Active Campus Drops", tag: "Simulated Window", value: activeDrops, prefix: "" },
            {
              label: "Participating Students",
              tag: "Simulated Pool",
              value: participatingStudents,
              prefix: "",
            },
            { label: "Active Riders", tag: "Simulated Fleet", value: activeRiders, prefix: "" },
            { label: "Consolidated Batches", tag: "Measured DB", value: totalBatches, prefix: "" },
            {
              label: "Gross Order Value (Not Revenue)",
              tag: "Measured DB",
              value: gov,
              prefix: "₹",
            },
            { label: "Student Savings", tag: "Projected Est.", value: studentSavings, prefix: "₹" },
            {
              label: "Avg Gate Wait (WalkSync)",
              tag: "Simulated Est.",
              value: `${avgWaitTime} min`,
              raw: true,
            },
            {
              label: "Collection Success Rate",
              tag: "Measured DB",
              value: `${collectionSuccessRate}%`,
              raw: true,
            },
            {
              label: "Est. Fulfilment Savings",
              tag: "Projected Est.",
              value: estFulfilmentSavings,
              prefix: "₹",
            },
          ].map((kpi) => (
            <div key={kpi.label} className="cd-card rounded-2xl p-4">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-[#20172E]/65">
                  {kpi.label}
                </span>
              </div>
              <div className="font-numeric mt-1.5 text-2xl font-extrabold text-[#231937]">
                {"raw" in kpi ? (
                  kpi.value
                ) : (
                  <AnimatedPrice
                    value={kpi.value as number}
                    prefix={kpi.prefix}
                  />
                )}
              </div>
              <span className="mt-1 inline-block rounded-full bg-[#FFF5DE] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#231937]/70">
                {kpi.tag}
              </span>
            </div>
          ))}
        </section>

        {/* Chart + Live Batches Table */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="cd-card min-w-0 rounded-[28px] p-5 lg:col-span-5">
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              Orders by Delivery Window
            </h2>
            <p className="mb-3 text-xs text-[#20172E]/65">
              Simulated slot pool vs live database orders
            </p>
            <div className="h-[260px] w-full min-w-0">
              <ResponsiveContainer width="100%" height={260} minWidth={200}>
                <BarChart data={windowChartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="rgba(35,25,55,0.08)"
                  />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="Pooled Students"
                    fill="#231937"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="Live DB Orders"
                    fill="#FF5937"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="cd-card min-w-0 rounded-[28px] p-5 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-support text-base font-extrabold text-[#231937]">
                Live Consolidated Batches
              </h2>
              <Link
                href="/operations/drops"
                className="text-xs font-bold text-[#FF5937] hover:underline"
              >
                Manage Drops →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#231937]/10 text-[#20172E]/60">
                    <th className="py-2 pr-3">Batch</th>
                    <th className="py-2 pr-3">Kitchen</th>
                    <th className="py-2 pr-3">Rider</th>
                    <th className="py-2 pr-3">Load</th>
                    <th className="py-2 pr-3">ETA / Delay</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#231937]/8">
                  {batches.map((b) => (
                    <tr key={b.id}>
                      <td className="py-2.5 pr-3 font-numeric font-extrabold text-[#231937]">
                        {b.batchCode}
                      </td>
                      <td className="py-2.5 pr-3">{b.restaurantName}</td>
                      <td className="py-2.5 pr-3">
                        {b.rider?.name ?? "Unassigned"}
                      </td>
                      <td className="py-2.5 pr-3 font-numeric font-bold">
                        {b.orderCount}/{b.capacity}
                      </td>
                      <td className="py-2.5 pr-3 font-numeric">
                        {b.etaMinutes + b.delayMinutes}m
                        {b.delayMinutes > 0 && (
                          <span className="ml-1 text-[#FF5937]">
                            (+{b.delayMinutes}m)
                          </span>
                        )}
                      </td>
                      <td className="py-2.5">
                        <span className="rounded-full bg-[#FFCD40] px-2.5 py-0.5 text-[10px] font-extrabold text-[#231937]">
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </OperationsShell>
  );
}
