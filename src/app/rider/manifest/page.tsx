"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, QrCode, CheckCircle2, Clock } from "lucide-react";
import { RiderShell } from "@/components/rider/RiderShell";
import { useCampusStore } from "@/store/useCampusStore";

const FILTERS = [
  "All",
  "Ready",
  "Walking",
  "Buddy pickup",
  "Pending",
  "Collected",
] as const;

type ManifestFilter = (typeof FILTERS)[number];

export default function RiderManifestPage() {
  const { batches } = useCampusStore();
  const [filter, setFilter] = useState<ManifestFilter>("All");
  const [query, setQuery] = useState("");

  const activeBatch =
    batches.find((b) => b.status !== "COMPLETED") ?? batches[0] ?? null;

  const entries = useMemo(() => activeBatch?.orders ?? [], [activeBatch]);
  const collectedCount = entries.filter(
    (e) => e.order.status === "COLLECTED"
  ).length;
  const progressPct =
    entries.length > 0 ? Math.round((collectedCount / entries.length) * 100) : 0;

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      const ord = entry.order;
      if (q && !ord.orderCode.toLowerCase().includes(q)) return false;

      switch (filter) {
        case "Ready":
          return (
            ord.status !== "COLLECTED" &&
            ["AT_GATE", "LEAVING_HOSTEL", "BUDDY_COLLECTING"].includes(
              ord.readinessStatus
            )
          );
        case "Walking":
          return (
            ord.status !== "COLLECTED" &&
            ["LEAVING_HOSTEL", "WALKING"].includes(ord.readinessStatus)
          );
        case "Buddy pickup":
          return ord.pickupMode === "BUDDY";
        case "Pending":
          return ord.status !== "COLLECTED";
        case "Collected":
          return ord.status === "COLLECTED";
        default:
          return true;
      }
    });
  }, [entries, filter, query]);

  return (
    <RiderShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-full bg-[#FFCD40] px-3 py-1 text-xs font-extrabold text-[#231937]">
              Privacy-Safe Consolidated Manifest
            </span>
            <h1 className="mt-2 font-poster text-3xl text-[#231937]">
              {activeBatch?.batchCode ?? "BATCH MANIFEST"}
            </h1>
            <p className="text-xs text-[#20172E]/70">
              Showing package tags &amp; gate readiness only (student phone/private details hidden).
            </p>
          </div>

          <Link
            href="/rider/scan"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#FF5937] px-5 py-2.5 text-xs font-bold text-white shadow-sm"
          >
            <QrCode className="h-4 w-4" />
            Open QR Verification
          </Link>
        </div>

        {/* Completion Progress Bar */}
        <div className="cd-card rounded-3xl p-5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>Gate Handover Progress</span>
            <span className="font-numeric text-[#FF5937]">
              {collectedCount} / {entries.length} collected ({progressPct}%)
            </span>
          </div>
          <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-[#FFF5DE]">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full rounded-full bg-[#231937] transition-all duration-300"
            />
          </div>
        </div>

        {/* Search & Filter Chips */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#20172E]/45" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order ref (e.g. CD-7420)"
              className="min-h-[44px] w-full rounded-full border border-[#231937]/15 bg-white pl-10 pr-4 font-numeric text-xs font-semibold text-[#231937]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  filter === f
                    ? "bg-[#231937] text-[#FFCD40]"
                    : "border border-[#231937]/15 bg-white text-[#231937]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Manifest List */}
        {filteredEntries.length === 0 ? (
          <div className="cd-card rounded-3xl p-8 text-center text-xs text-[#20172E]/65">
            No orders match this manifest filter.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEntries.map((entry) => {
              const ord = entry.order;
              const isCollected = ord.status === "COLLECTED";
              const mealSummary = ord.items
                .map((i) => `${i.quantity}× ${i.menuItem.name}`)
                .join(", ");

              return (
                <div
                  key={entry.id}
                  className="cd-card flex flex-col justify-between gap-4 rounded-3xl p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[#231937] px-2.5 py-1 font-numeric text-xs font-extrabold text-[#FFCD40]">
                        PKG #{entry.packageNumber}
                      </span>
                      <span className="font-poster text-xl text-[#231937]">
                        {ord.orderCode}
                      </span>
                      <span className="rounded-full bg-[#FFF5DE] px-2.5 py-0.5 text-[11px] font-bold text-[#231937]">
                        {ord.pickupMode === "BUDDY"
                          ? "Buddy Pickup"
                          : "Self Pickup"}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-[#20172E]/80">
                      {mealSummary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E9DDF8] px-3 py-1.5 text-xs font-extrabold text-[#231937]">
                      <Clock className="h-3.5 w-3.5 text-[#FF5937]" />
                      {ord.readinessStatus.replaceAll("_", " ")}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold ${
                        isCollected
                          ? "bg-[#BDEB87] text-[#231937]"
                          : "bg-[#FF5937]/15 text-[#FF5937]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isCollected ? "Collected" : "Pending"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </RiderShell>
  );
}
