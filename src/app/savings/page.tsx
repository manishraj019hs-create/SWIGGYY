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
import { AnimatedPrice } from "@/components/motion/AnimatedPrice";

export default function SavingsDashboardPage() {
  const { orders, monthlyMetrics } = useCampusStore();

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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12 space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#BDEB87] px-3 py-1 text-xs font-extrabold text-[#231937]">
          Simulated &amp; Estimated Student Impact
        </span>
        <h1 className="mt-2 font-poster text-[clamp(2.2rem,5vw,3.6rem)] leading-[0.95] text-[#231937]">
          STUDENT <span className="text-[#FF5937]">SAVINGS LEDGER.</span>
        </h1>
        <p className="mt-1 text-sm text-[#20172E]/75">
          Cumulative affordability and gate waiting-time savings for BIT Mesra, Deoghar residents.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-[#231937]/15 bg-white px-4 py-3 text-xs text-[#20172E]/80">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5937]" />
        <span>
          <strong>Simulated &amp; Estimated Metrics:</strong> Aug–Dec figures represent simulated campus baseline history combined with orders placed in this live session.
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="cd-aubergine-card rounded-[26px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#E9DDF8]/80">
              Total Estimated Savings
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#BDEB87] text-[#231937]">
              <PiggyBank className="h-5 w-5" />
            </div>
          </div>
          <AnimatedPrice
            value={totalEstimatedSavings}
            className="mt-3 block text-3xl font-extrabold text-[#FFCD40]"
          />
          <p className="mt-1 text-[11px] text-[#E9DDF8]/70">
            Pooled delivery fees + campus menu bundles (Est.)
          </p>
        </div>

        <div className="cd-card rounded-[26px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#20172E]/65">
              Orders Completed
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5937]/15 text-[#FF5937]">
              <ShoppingBag className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 font-numeric text-3xl font-extrabold text-[#231937]">
            {totalOrdersCompleted}
          </p>
          <p className="mt-1 text-[11px] text-[#20172E]/60">
            Includes {sessionOrders.length} live session order
            {sessionOrders.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="cd-card rounded-[26px] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#20172E]/65">
              Est. Waiting Time Saved
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9DDF8] text-[#231937]">
              <Clock3 className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 font-numeric text-3xl font-extrabold text-[#231937]">
            {Math.floor(totalWaitMinutesSaved / 60)}h{" "}
            {totalWaitMinutesSaved % 60}m
          </p>
          <p className="mt-1 text-[11px] text-[#20172E]/60">
            {totalWaitMinutesSaved} mins saved from 650m gate waiting via WalkSync
          </p>
        </div>
      </div>

      <div className="cd-card rounded-[28px] p-5 sm:p-7">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-support text-lg font-extrabold text-[#231937]">
              Monthly Spending Comparison (Simulated)
            </h2>
            <p className="text-xs text-[#20172E]/65">
              Standalone city delivery cost vs CampusDrop pooled spend (INR)
            </p>
          </div>
          <span className="rounded-full bg-[#FFCD40] px-3 py-1 text-[11px] font-extrabold text-[#231937]">
            Avg ~30% cost reduction
          </span>
        </div>

        <div className="h-[310px] w-full min-w-0">
          <ResponsiveContainer width="100%" height={300} minWidth={200}>
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="rgba(35,25,55,0.09)"
              />
              <XAxis
                dataKey="month"
                tick={{ fill: "#231937", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#231937", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFF5DE",
                  borderRadius: "16px",
                  border: "1px solid rgba(35,25,55,0.15)",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              <Bar
                dataKey="Regular Spend (Est.)"
                fill="#E9DDF8"
                radius={[8, 8, 0, 0]}
              />
              <Bar
                dataKey="CampusDrop Spend"
                fill="#231937"
                radius={[8, 8, 0, 0]}
              />
              <Bar
                dataKey="Savings (Est.)"
                fill="#FF5937"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
