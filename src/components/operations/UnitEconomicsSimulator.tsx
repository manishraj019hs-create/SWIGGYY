"use client";

import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { AlertCircle, CheckCircle2, Sliders, Info } from "lucide-react";
import {
  calculateUnitEconomics,
  type UnitEconomicsInput,
} from "@/lib/domain/unit-economics";

const DEFAULT_INPUT: UnitEconomicsInput = {
  participatingStudents: 24,
  averageOrderValue: 165,
  baselineDeliveryTrips: 24,
  riderBatchCapacity: 8,
  compatibleGroupsCount: 2,
  baselineCostPerTrip: 48,
  consolidatedCostPerTrip: 65,
  additionalHandlingCost: 90,
  studentDiscountPerOrder: 15,
  platformShareOfDiscountPct: 40,
  illustrativeCommissionPct: 18,
};

export function UnitEconomicsSimulator() {
  const [inputs, setInputs] = useState<UnitEconomicsInput>(DEFAULT_INPUT);

  const result = useMemo(() => calculateUnitEconomics(inputs), [inputs]);

  function updateField<K extends keyof UnitEconomicsInput>(
    key: K,
    val: number
  ) {
    setInputs((prev) => ({ ...prev, [key]: val }));
  }

  const chartData = [
    {
      name: "Baseline Fulfilment",
      value: result.baselineFulfilmentCost,
      fill: "#E9DDF8",
    },
    {
      name: "Consolidated Cost",
      value: result.consolidatedFulfilmentCost,
      fill: "#231937",
    },
    {
      name: "Ops Savings",
      value: result.estimatedOperationalSavings,
      fill: "#BDEB87",
    },
    {
      name: "Platform Discounts",
      value: result.platformFundedDiscounts,
      fill: "#FFCD40",
    },
    {
      name: "Net Ops Impact",
      value: result.netOperationalImpact,
      fill: result.isOperationallyViable ? "#FF5937" : "#dc2626",
    },
  ];

  return (
    <div className="cd-card rounded-[30px] p-5 sm:p-7 space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCD40] px-3 py-1 text-xs font-extrabold text-[#231937]">
            <Sliders className="h-3.5 w-3.5" />
            Interactive Financial Impact Model (Simulated Assumptions)
          </span>
          <h2 className="mt-2 font-poster text-2xl text-[#231937] sm:text-3xl">
            UNIT ECONOMICS SIMULATOR
          </h2>
          <p className="mt-1 text-xs text-[#20172E]/70">
            Adjust batch size, trip costs, and discount funding split. Negative outcomes display honestly when subsidies exceed pooling savings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setInputs(DEFAULT_INPUT)}
            className="min-h-[38px] rounded-full bg-[#231937] px-3.5 py-1.5 text-xs font-bold text-[#FFCD40] cursor-pointer"
          >
            BIT Deoghar Optimal
          </button>
          <button
            type="button"
            onClick={() =>
              setInputs({
                participatingStudents: 40,
                averageOrderValue: 150,
                baselineDeliveryTrips: 25,
                riderBatchCapacity: 5,
                compatibleGroupsCount: 1,
                baselineCostPerTrip: 50,
                consolidatedCostPerTrip: 80,
                additionalHandlingCost: 80,
                studentDiscountPerOrder: 10,
                platformShareOfDiscountPct: 100,
                illustrativeCommissionPct: 0,
              })
            }
            className="min-h-[38px] rounded-full bg-[#BDEB87] px-3.5 py-1.5 text-xs font-bold text-[#231937] cursor-pointer"
          >
            Slide 4 Deck Model (40 Orders)
          </button>
          <button
            type="button"
            onClick={() =>
              setInputs({
                ...DEFAULT_INPUT,
                participatingStudents: 10,
                baselineDeliveryTrips: 10,
                riderBatchCapacity: 4,
                compatibleGroupsCount: 3,
                consolidatedCostPerTrip: 85,
                additionalHandlingCost: 220,
                studentDiscountPerOrder: 35,
                platformShareOfDiscountPct: 80,
              })
            }
            className="min-h-[38px] rounded-full border border-[#FF5937] px-3.5 py-1.5 text-xs font-bold text-[#FF5937] hover:bg-[#FFF5DE] cursor-pointer"
          >
            Test Negative Viability
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Adjustable Inputs */}
        <div className="grid gap-3 rounded-3xl bg-[#FFF5DE]/75 p-4 sm:grid-cols-2 lg:col-span-6">
          {(
            [
              {
                key: "participatingStudents",
                label: "Participating Students (Orders)",
                min: 1,
                max: 80,
                step: 1,
              },
              {
                key: "averageOrderValue",
                label: "Avg Order Value (₹)",
                min: 60,
                max: 400,
                step: 5,
              },
              {
                key: "baselineDeliveryTrips",
                label: "Baseline Solo Trips",
                min: 1,
                max: 80,
                step: 1,
              },
              {
                key: "riderBatchCapacity",
                label: "Rider Batch Capacity",
                min: 2,
                max: 16,
                step: 1,
              },
              {
                key: "compatibleGroupsCount",
                label: "Compatible Kitchen Groups",
                min: 1,
                max: 6,
                step: 1,
              },
              {
                key: "baselineCostPerTrip",
                label: "Baseline Cost / Trip (₹)",
                min: 20,
                max: 120,
                step: 2,
              },
              {
                key: "consolidatedCostPerTrip",
                label: "Consolidated Cost / Trip (₹)",
                min: 30,
                max: 150,
                step: 5,
              },
              {
                key: "additionalHandlingCost",
                label: "Batch Handling / Bagging (₹)",
                min: 0,
                max: 400,
                step: 10,
              },
              {
                key: "studentDiscountPerOrder",
                label: "Student Discount / Order (₹)",
                min: 0,
                max: 80,
                step: 5,
              },
              {
                key: "platformShareOfDiscountPct",
                label: "Platform Share of Discount (%)",
                min: 0,
                max: 100,
                step: 5,
              },
              {
                key: "illustrativeCommissionPct",
                label: "Illustrative Commission (%)",
                min: 0,
                max: 30,
                step: 1,
              },
            ] as const
          ).map((field) => (
            <label
              key={field.key}
              className="block rounded-2xl bg-white p-3 text-xs"
            >
              <div className="flex justify-between font-bold text-[#231937]">
                <span>{field.label}</span>
                <span className="font-numeric text-[#FF5937]">
                  {inputs[field.key]}
                </span>
              </div>
              <input
                type="range"
                min={field.min}
                max={field.max}
                step={field.step}
                value={inputs[field.key]}
                onChange={(e) =>
                  updateField(field.key, Number(e.target.value))
                }
                className="mt-1.5 w-full accent-[#FF5937] cursor-pointer"
              />
            </label>
          ))}
        </div>

        {/* Right: Viability Banner + Financial Outputs + Chart */}
        <div className="space-y-4 lg:col-span-6">
          <div
            className={`flex items-center justify-between gap-3 rounded-2xl p-4 ${
              result.isOperationallyViable
                ? "bg-[#BDEB87] text-[#231937]"
                : "bg-[#FF5937] text-white"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {result.isOperationallyViable ? (
                <CheckCircle2 className="h-6 w-6 shrink-0" />
              ) : (
                <AlertCircle className="h-6 w-6 shrink-0" />
              )}
              <div>
                <p className="font-support text-sm font-extrabold">
                  {result.isOperationallyViable
                    ? "Operationally Viable Pool"
                    : "Negative Unit Economics (Subsidy Exceeds Savings)"}
                </p>
                <p className="text-[11px] opacity-85">
                  Net Operational Impact: ₹{result.netOperationalImpact} • With{" "}
                  {inputs.illustrativeCommissionPct}% illustrative commission: ₹
                  {result.netImpactWithCommission}
                </p>
              </div>
            </div>
            <span className="font-numeric text-xl font-extrabold">
              ₹{result.netOperationalImpact}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 text-xs">
            <div className="rounded-2xl bg-[#FFF5DE] p-3">
              <span className="text-[10px] font-bold uppercase text-[#20172E]/60">
                Gross Order Value
              </span>
              <p className="font-numeric text-lg font-extrabold text-[#231937]">
                ₹{result.grossOrderValue.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFF5DE] p-3">
              <span className="text-[10px] font-bold uppercase text-[#20172E]/60">
                Trips Avoided
              </span>
              <p className="font-numeric text-lg font-extrabold text-[#FF5937]">
                {result.tripsAvoided} ({result.consolidatedTrips} trips)
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFF5DE] p-3">
              <span className="text-[10px] font-bold uppercase text-[#20172E]/60">
                Savings / Order
              </span>
              <p className="font-numeric text-lg font-extrabold text-[#231937]">
                ₹{result.estimatedSavingsPerOrder}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFF5DE] p-3">
              <span className="text-[10px] font-bold uppercase text-[#20172E]/60">
                Platform-Funded Disc.
              </span>
              <p className="font-numeric text-lg font-extrabold text-[#231937]">
                ₹{result.platformFundedDiscounts}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFF5DE] p-3">
              <span className="text-[10px] font-bold uppercase text-[#20172E]/60">
                Restaurant-Funded Disc.
              </span>
              <p className="font-numeric text-lg font-extrabold text-[#231937]">
                ₹{result.restaurantFundedDiscounts}
              </p>
            </div>
            <div className="rounded-2xl bg-[#231937] p-3 text-white">
              <span className="text-[10px] font-bold uppercase text-[#FFCD40]">
                Break-Even Disc.
              </span>
              <p className="font-numeric text-lg font-extrabold">
                ₹{result.breakEvenDiscountPerOrder}/ord
              </p>
            </div>
          </div>

          <div className="h-[220px] w-full min-w-0 rounded-2xl border border-[#231937]/10 bg-white p-3">
            <ResponsiveContainer width="100%" height={195} minWidth={200}>
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(35,25,55,0.08)"
                />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="flex items-start gap-1.5 text-[11px] text-[#20172E]/65">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF5937]" />
            <span>
              Student affordability improved by{" "}
              <strong className="font-numeric text-[#231937]">
                {result.affordabilityImprovementPct}%
              </strong>
              . All values are simulated model assumptions for competition evaluation.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
