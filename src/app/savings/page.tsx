"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { PiggyBank, ShoppingBag, Clock3, Info } from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";

export default function SavingsDashboardPage() {
  const { orders, monthlyMetrics } = useCampusStore();

  // Combine simulated historical campus metrics with live session orders
  const historicalSaved = monthlyMetrics.reduce((s, m) => s + m.totalSaved, 0);
  const historicalOrders = monthlyMetrics.reduce(
    (s, m) => s + m.ordersCount,
    0
  );
  const historicalWaitSaved = monthlyMetrics.reduce(
    (s, m) => s + m.waitMinutesSaved,
    0
  );

  const sessionOrders = orders.filter((o) => !o.isDemoOrder);
  const sessionSaved = sessionOrders.reduce((s, o) => s + o.totalSavings, 0);
  const sessionWaitSaved = sessionOrders.length * 14;

  const totalEstimatedSavings = historicalSaved + sessionSaved;
  const totalOrdersCompleted =
    historicalOrders +
    orders.filter((o) => o.status === "COLLECTED" || !o.isDemoOrder).length;
  const totalWaitMinutesSaved = historicalWaitSaved + sessionWaitSaved;

  const chartData = monthlyMetrics.map((m) => ({
    month: m.month,
    "Regular Spend (Est.)": m.regularSpend,
    "CampusDrop Spend": m.campusDropSpend,
    "Savings (Est.)": m.totalSaved,
  }));

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C5F17D]/65 px-3 py-1 text-[11px] font-bold text-[#103E36]">
          Simulated &amp; Estimated Student Impact
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#182B26] sm:text-3xl">
          Student Savings Dashboard
        </h1>
        <p className="mt-1 text-sm text-[#182B26]/70">
          Cumulative affordability and waiting-time savings for BIT Mesra, Deoghar hostel residents.
        </p>
      </div>

      {/* Transparency Banner */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#103E36]/15 bg-[#F2EFE6]/75 px-4 py-3 text-xs text-[#182B26]/80">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FF632C]" />
        <span>
          <strong>Simulated &amp; Estimated Metrics:</strong> Aug–Dec monthly figures represent simulated BIT Deoghar student baseline history combined with any orders you place in this live session.
        </span>
      </div>

      {/* KPI Trio */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="cd-card rounded-[24px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#182B26]/65">
              Total Estimated Savings
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C5F17D] text-[#103E36]">
              <PiggyBank className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-numeric text-3xl font-extrabold text-[#103E36]">
            ₹{totalEstimatedSavings.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-[11px] text-[#182B26]/60">
            Pooled delivery fees + campus menu bundles (Est.)
          </p>
        </div>

        <div className="cd-card rounded-[24px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#182B26]/65">
              Orders Completed
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF632C]/15 text-[#FF632C]">
              <ShoppingBag className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-numeric text-3xl font-extrabold text-[#182B26]">
            {totalOrdersCompleted}
          </p>
          <p className="mt-1 text-[11px] text-[#182B26]/60">
            Includes {sessionOrders.length} live session order
            {sessionOrders.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="cd-card rounded-[24px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#182B26]/65">
              Est. Waiting Time Saved
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#103E36] text-[#C5F17D]">
              <Clock3 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-numeric text-3xl font-extrabold text-[#182B26]">
            {Math.floor(totalWaitMinutesSaved / 60)}h{" "}
            {totalWaitMinutesSaved % 60}m
          </p>
          <p className="mt-1 text-[11px] text-[#182B26]/60">
            {totalWaitMinutesSaved} mins saved from 650m Main Gate waiting via WalkSync
          </p>
        </div>
      </div>

      {/* Monthly Spending vs Savings Chart */}
      <div className="cd-card rounded-[26px] p-5 sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#182B26]">
              Monthly Spending Comparison (Simulated)
            </h2>
            <p className="text-xs text-[#182B26]/65">
              Standalone city delivery cost vs CampusDrop pooled spend (INR)
            </p>
          </div>
          <span className="rounded-full bg-[#FAF9F5] border border-[#182B26]/10 px-3 py-1 text-[11px] font-bold text-[#103E36]">
            Avg ~30% cost reduction
          </span>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="rgba(24,43,38,0.08)"
              />
              <XAxis
                dataKey="month"
                tick={{ fill: "#182B26", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#182B26", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FAF9F5",
                  borderRadius: "16px",
                  border: "1px solid rgba(24,43,38,0.12)",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              <Bar
                dataKey="Regular Spend (Est.)"
                fill="#D7D2C5"
                radius={[8, 8, 0, 0]}
              />
              <Bar
                dataKey="CampusDrop Spend"
                fill="#103E36"
                radius={[8, 8, 0, 0]}
              />
              <Bar
                dataKey="Savings (Est.)"
                fill="#FF632C"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
