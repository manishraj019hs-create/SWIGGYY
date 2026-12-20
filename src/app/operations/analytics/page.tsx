"use client";

import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { OperationsShell } from "@/components/operations/OperationsShell";
import { UnitEconomicsSimulator } from "@/components/operations/UnitEconomicsSimulator";
import { useCampusStore } from "@/store/useCampusStore";

export default function OperationsAnalyticsPage() {
  const { orders, batches, menuItems, monthlyMetrics } = useCampusStore();

  // Category distribution from menu & orders
  const categoryMap = new Map<string, number>();
  for (const item of menuItems) {
    categoryMap.set(item.category, (categoryMap.get(item.category) ?? 0) + 1);
  }
  const categoryData = Array.from(categoryMap.entries()).map(([name, count]) => ({
    name,
    Dishes: count,
  }));

  // Budget distribution from real orders + catalog
  const budgetBuckets = [
    {
      bracket: "≤ ₹99",
      Count: menuItems.filter((m) => m.dropPrice <= 99).length,
    },
    {
      bracket: "₹100–₹149",
      Count: menuItems.filter((m) => m.dropPrice > 99 && m.dropPrice <= 149)
        .length,
    },
    {
      bracket: "₹150+",
      Count: menuItems.filter((m) => m.dropPrice > 149).length,
    },
  ];

  const comparisonData = [
    {
      mode: "Individual Trips (Est.)",
      Trips: Math.max(orders.length, 20),
      "Avg Wait (min)": 16,
    },
    {
      mode: "CampusDrop Pooled",
      Trips: Math.max(batches.length, 3),
      "Avg Wait (min)": 2.4,
    },
  ];

  return (
    <OperationsShell>
      <div className="space-y-8">
        <div>
          <span className="inline-block rounded-full bg-[#E9DDF8] px-3 py-1 text-xs font-extrabold text-[#231937]">
            Shared Database &amp; Simulated Analytics
          </span>
          <h1 className="mt-2 font-poster text-3xl text-[#231937]">
            BUSINESS ANALYTICS &amp; UNIT ECONOMICS
          </h1>
        </div>

        {/* Interactive Unit Economics Simulator */}
        <UnitEconomicsSimulator />

        {/* Analytics Charts Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="cd-card rounded-[26px] p-5">
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              Orders Over Time (Simulated History)
            </h2>
            <div className="mt-3 h-[250px] w-full min-w-0">
              <ResponsiveContainer width="100%" height={250} minWidth={200}>
                <AreaChart data={monthlyMetrics}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="rgba(35,25,55,0.08)"
                  />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="ordersCount"
                    name="Orders"
                    stroke="#FF5937"
                    fill="#FFCD40"
                    fillOpacity={0.45}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="cd-card rounded-[26px] p-5">
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              Individual vs Consolidated Deliveries &amp; Wait Time
            </h2>
            <div className="mt-3 h-[250px] w-full min-w-0">
              <ResponsiveContainer width="100%" height={250} minWidth={200}>
                <BarChart data={comparisonData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="rgba(35,25,55,0.08)"
                  />
                  <XAxis dataKey="mode" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Trips" fill="#231937" radius={[6, 6, 0, 0]} />
                  <Bar
                    dataKey="Avg Wait (min)"
                    fill="#FF5937"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="cd-card rounded-[26px] p-5">
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              Popular Food Categories
            </h2>
            <div className="mt-3 h-[240px] w-full min-w-0">
              <ResponsiveContainer width="100%" height={240} minWidth={200}>
                <BarChart data={categoryData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="rgba(35,25,55,0.08)"
                  />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="Dishes" fill="#231937" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="cd-card rounded-[26px] p-5">
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              Student Budget Distribution
            </h2>
            <div className="mt-3 h-[240px] w-full min-w-0">
              <ResponsiveContainer width="100%" height={240} minWidth={200}>
                <BarChart data={budgetBuckets}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="rgba(35,25,55,0.08)"
                  />
                  <XAxis dataKey="bracket" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="Count" fill="#BDEB87" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </OperationsShell>
  );
}
