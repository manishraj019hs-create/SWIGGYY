"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Plus, Minus, Wallet, Sparkles } from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";

const QUICK_BUDGETS = [79, 99, 129, 149, 199];

export function BudgetSlider() {
  const {
    initialized,
    menuItems,
    dropSlots,
    selectedDropSlotId,
    cart,
    addToCart,
    decrementFromCart,
  } = useCampusStore();

  const [budget, setBudget] = useState(149);

  const activeSlot =
    dropSlots.find((s) => s.id === selectedDropSlotId) ?? dropSlots[0];
  const pooledFee = activeSlot?.pooledDeliveryFee ?? 12;
  const packagingFee = 5;

  // All filters consider the FINAL PAYABLE AMOUNT (dish dropPrice + pooled delivery + packaging)
  const matchingMeals = useMemo(() => {
    return menuItems
      .map((item) => {
        const finalPayable = item.dropPrice + pooledFee + packagingFee;
        const regularPayable =
          item.regularPrice + (activeSlot?.regularDeliveryFee ?? 49) + packagingFee;
        return {
          item,
          finalPayable,
          regularPayable,
          totalSavings: regularPayable - finalPayable,
        };
      })
      .filter((entry) => entry.finalPayable <= budget)
      .sort((a, b) => a.finalPayable - b.finalPayable);
  }, [menuItems, budget, pooledFee, activeSlot?.regularDeliveryFee]);

  return (
    <section
      id="budget-mode"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16"
    >
      <div className="rounded-[34px] border border-[#231937]/12 bg-white p-4 shadow-lg sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#BDEB87] px-3 py-1 text-xs font-extrabold text-[#231937]">
              <Wallet className="h-3.5 w-3.5" />
              Signature Affordability Filter (Final Payable)
            </span>
            <h2 className="mt-2 font-poster text-[clamp(2.2rem,5vw,3.8rem)] leading-[0.95] text-[#231937]">
              YOUR BUDGET. <span className="text-[#FF5937]">YOUR DINNER.</span>
            </h2>
            <p className="mt-2 max-w-xl text-xs text-[#20172E]/70 sm:text-sm">
              Slide from ₹50 to ₹500. Results filter by{" "}
              <strong>final payable total</strong> (meal + ₹{pooledFee} pooled
              delivery + ₹{packagingFee} packaging).
            </p>
          </div>

          <div className="rounded-3xl bg-[#231937] px-6 py-4 text-white">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#FFCD40]">
              Max Final Payable
            </span>
            <div className="font-poster text-4xl leading-none text-white">
              ₹{budget}
            </div>
            <span className="font-numeric mt-1 block text-xs text-[#BDEB87]">
              {matchingMeals.length} meals fit this budget
            </span>
          </div>
        </div>

        {/* Range Slider + Quick Pills */}
        <div className="mt-7 rounded-3xl bg-[#FFF5DE] p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex-1">
              <input
                type="range"
                aria-label="Filter meals by maximum final payable budget"
                min={50}
                max={500}
                step={5}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full accent-[#FF5937] cursor-pointer"
              />
              <div className="mt-1 flex justify-between font-numeric text-[11px] font-bold text-[#20172E]/60">
                <span>₹50</span>
                <span>₹150</span>
                <span>₹300</span>
                <span>₹500</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_BUDGETS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setBudget(val)}
                  className={`min-h-[40px] rounded-full px-4 py-1.5 font-numeric text-xs font-extrabold transition cursor-pointer ${
                    budget === val
                      ? "bg-[#FF5937] text-white shadow-xs"
                      : "bg-white text-[#231937] border border-[#231937]/12 hover:bg-[#E9DDF8]"
                  }`}
                >
                  ≤ ₹{val}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Real-time Filtered Grid */}
        {!initialized && menuItems.length === 0 ? (
          <div className="mt-6 grid min-h-[420px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((slot) => (
              <div
                key={slot}
                className="h-44 animate-pulse rounded-3xl bg-[#FFF5DE]/60 p-4"
              />
            ))}
          </div>
        ) : matchingMeals.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-[#231937]/20 bg-[#FFF5DE]/45 p-8 text-center">
            <p className="font-poster text-2xl text-[#231937]">
              NO COMPLETE DELIVERED MEALS UNDER ₹{budget}
            </p>
            <p className="mt-1 text-xs text-[#20172E]/65">
              With ₹{pooledFee} pooled delivery + ₹{packagingFee} packaging, the
              lowest delivered combo starts at ₹86.
            </p>
            <button
              type="button"
              onClick={() => setBudget(99)}
              className="mt-4 min-h-[42px] rounded-full bg-[#231937] px-5 py-2 text-xs font-bold text-[#FFCD40] cursor-pointer"
            >
              Jump to ₹99 Budget
            </button>
          </div>
        ) : (
          <div className="mt-6 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matchingMeals.map(
              ({ item, finalPayable, regularPayable, totalSavings }) => {
                const qty =
                  cart.find((c) => c.menuItemId === item.id)?.quantity ?? 0;
                return (
                  <div
                    key={item.id}
                    className="flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border border-[#231937]/10 bg-[#FFF5DE]/50 p-3.5 transition-transform duration-150 hover:-translate-y-0.5 sm:p-4"
                  >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm sm:h-20 sm:w-20">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : (
                            <Wallet className="h-6 w-6 text-[#231937]/30" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-support text-sm font-bold text-[#231937]">
                            {item.name}
                          </h3>
                          <p className="text-[11px] text-[#20172E]/75">
                            {item.restaurant.name}
                          </p>
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#BDEB87] px-2.5 py-0.5 font-numeric text-[10px] font-extrabold text-[#231937]">
                            <Sparkles className="h-3 w-3" />
                            Save ₹{totalSavings}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex min-w-0 items-center justify-between gap-2 border-t border-[#231937]/10 pt-3">
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-1.5 font-numeric">
                            <span className="text-lg font-extrabold text-[#231937]">
                              ₹{finalPayable}
                            </span>
                            <span className="text-xs text-[#20172E]/65 line-through">
                              ₹{regularPayable}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#20172E]/75">
                            Final payable (incl. ₹{pooledFee} drop)
                          </span>
                        </div>

                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => addToCart(item.id)}
                            className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full bg-[#FF5937] px-3.5 py-2 text-xs font-bold text-white cursor-pointer sm:px-4"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#231937] px-2 py-1 text-white">
                            <button
                              type="button"
                              onClick={() => decrementFromCart(item.id)}
                              className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="font-numeric min-w-[16px] text-center text-xs font-bold text-[#FFCD40]">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => addToCart(item.id)}
                              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFCD40] text-[#231937] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }
              )}
          </div>
        )}
      </div>
    </section>
  );
}
