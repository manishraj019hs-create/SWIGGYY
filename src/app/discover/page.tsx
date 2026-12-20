"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, ShoppingBag, ArrowRight, X } from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { FoodCard } from "@/components/food/FoodCard";
import { calculateOrderPricing } from "@/lib/domain/campus-math";

const CATEGORIES = ["All", "Meals", "Snacks", "Combos", "Beverages", "Desserts"];
const BUDGETS = [
  { label: "Any Price", value: null },
  { label: "Under ₹99", value: 99 },
  { label: "Under ₹149", value: 149 },
  { label: "Under ₹199", value: 199 },
];

export default function DiscoverPage() {
  const {
    menuItems,
    cart,
    setCartOpen,
    budgetMax,
    setBudgetMax,
    dropSlots,
    selectedDropSlotId,
    mcpMetadata,
  } = useCampusStore();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [dietFilter, setDietFilter] = useState<"ALL" | "VEG" | "NONVEG">("ALL");

  const activeSlot =
    dropSlots.find((s) => s.id === selectedDropSlotId) ?? dropSlots[0];

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (dietFilter === "VEG" && !item.isVeg) return false;
      if (dietFilter === "NONVEG" && item.isVeg) return false;
      if (category !== "All" && item.category !== category) return false;
      if (budgetMax && item.dropPrice > budgetMax) return false;
      if (q) {
        const text =
          `${item.name} ${item.description} ${item.restaurant.name} ${item.category}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [menuItems, search, category, dietFilter, budgetMax]);

  const cartStats = useMemo(() => {
    const priced = cart
      .map((entry) => {
        const item = menuItems.find((m) => m.id === entry.menuItemId);
        if (!item) return null;
        return {
          menuItemId: item.id,
          quantity: entry.quantity,
          dropPrice: item.dropPrice,
          regularPrice: item.regularPrice,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const pricing = calculateOrderPricing(
      priced,
      (activeSlot?.participantCount ?? 18) + 1,
      activeSlot?.regularDeliveryFee ?? 49
    );
    const totalCount = cart.reduce((s, c) => s + c.quantity, 0);
    return { totalCount, pricing };
  }, [cart, menuItems, activeSlot]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C5F17D]/60 px-3 py-1 text-[11px] font-bold text-[#103E36]">
            Pooled Deoghar Kitchens • Simulated Swiggy MCP Catalog
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#182B26] sm:text-3xl">
            Food Discovery
          </h1>
          <p className="mt-1 text-sm text-[#182B26]/70">
            Compare final CampusDrop prices against standalone delivery rates before locking into{" "}
            <strong className="text-[#103E36]">
              {activeSlot?.label ?? "7:30 PM Evening Drop"}
            </strong>
            .
          </p>
        </div>
        {mcpMetadata && (
          <span className="text-[11px] font-medium text-[#182B26]/55">
            Source: {mcpMetadata.providerLabel}
          </span>
        )}
      </div>

      {/* Search + Veg/Non-Veg + Budget Bar */}
      <div className="cd-card space-y-4 rounded-[24px] p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#182B26]/45" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search biryani, dosa, paneer, chai, or restaurant..."
              className="w-full rounded-full border border-[#182B26]/12 bg-[#FAF9F5] py-2.5 pl-10 pr-9 text-sm text-[#182B26] placeholder:text-[#182B26]/45 focus:border-[#103E36] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#182B26]/50 hover:bg-[#182B26]/10 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Diet Filter Toggle */}
          <div className="inline-flex rounded-full bg-[#F2EFE6] p-1">
            {(
              [
                { id: "ALL", label: "All Food" },
                { id: "VEG", label: "Pure Veg" },
                { id: "NONVEG", label: "Non-Veg" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDietFilter(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  dietFilter === opt.id
                    ? "bg-[#103E36] text-[#FAF9F5]"
                    : "text-[#182B26]/70 hover:text-[#182B26]"
                }`}
              >
                {opt.id === "VEG" && (
                  <span className="h-2 w-2 rounded-full bg-[#22c55e]" />
                )}
                {opt.id === "NONVEG" && (
                  <span className="h-2 w-2 rounded-full bg-[#FF632C]" />
                )}
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category + Budget Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  category === cat
                    ? "bg-[#FF632C] text-[#FAF9F5]"
                    : "bg-[#FAF9F5] text-[#182B26]/75 hover:bg-[#F2EFE6]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <SlidersHorizontal className="mr-1 h-3.5 w-3.5 text-[#182B26]/55" />
            {BUDGETS.map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => setBudgetMax(b.value)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                  budgetMax === b.value
                    ? "bg-[#C5F17D] text-[#103E36]"
                    : "border border-[#182B26]/10 bg-white text-[#182B26]/70"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filteredItems.length === 0 ? (
        <div className="cd-card rounded-[24px] p-10 text-center">
          <p className="font-display text-lg font-bold text-[#182B26]">
            No dishes match these filters
          </p>
          <p className="mt-1 text-xs text-[#182B26]/65">
            Try clearing your search or expanding your budget bracket.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setDietFilter("ALL");
              setBudgetMax(null);
            }}
            className="mt-4 rounded-full bg-[#103E36] px-5 py-2 text-xs font-bold text-[#FAF9F5] cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {/* Sticky Basket Checkout Strip */}
      {cartStats.totalCount > 0 && (
        <div className="sticky bottom-20 z-20 mx-auto max-w-xl lg:bottom-6">
          <div className="flex items-center justify-between gap-4 rounded-full bg-[#103E36] px-5 py-3 text-[#FAF9F5] shadow-xl">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C5F17D] text-[#103E36]">
                <ShoppingBag className="h-4 w-4" />
              </span>
              <div>
                <p className="font-numeric text-xs font-extrabold">
                  {cartStats.totalCount} item{cartStats.totalCount > 1 ? "s" : ""} • ₹
                  {cartStats.pricing.finalPayable} payable
                </p>
                <p className="text-[11px] text-[#C5F17D]">
                  Est. saving ₹{cartStats.pricing.totalSavings} vs regular order
                </p>
              </div>
            </button>

            <Link
              href="/checkout"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF632C] px-4 py-2 text-xs font-bold text-[#FAF9F5] transition hover:bg-[#e85521]"
            >
              Checkout
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
