"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Plus, Sparkles } from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { calculateOrderPricing } from "@/lib/domain/campus-math";
import { MealTray } from "./MealTray";
import { ReceiptPanel } from "./ReceiptPanel";

const FEAST_CATEGORIES = [
  "All",
  "Rice",
  "Roti",
  "Curry",
  "Paneer",
  "Chicken",
  "Snacks",
  "Beverages",
  "Desserts",
];

export function BuildYourMeal() {
  const {
    menuItems,
    cart,
    addToCart,
    decrementFromCart,
    removeFromCart,
    dropSlots,
    selectedDropSlotId,
    appliedOfferCode,
  } = useCampusStore();

  const [activeTab, setActiveTab] = useState("All");

  const activeSlot =
    dropSlots.find((s) => s.id === selectedDropSlotId) ?? dropSlots[0];

  const trayEntries = useMemo(() => {
    return cart
      .map((entry) => {
        const item = menuItems.find((m) => m.id === entry.menuItemId);
        if (!item) return null;
        return { item, quantity: entry.quantity };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, menuItems]);

  const filteredOptions = useMemo(() => {
    if (activeTab === "All") return menuItems;
    return menuItems.filter(
      (m) => m.category.toLowerCase() === activeTab.toLowerCase()
    );
  }, [menuItems, activeTab]);

  const pricing = calculateOrderPricing(
    trayEntries.map((e) => ({
      menuItemId: e.item.id,
      quantity: e.quantity,
      dropPrice: e.item.dropPrice,
      regularPrice: e.item.regularPrice,
    })),
    (activeSlot?.participantCount ?? 18) + 1,
    activeSlot?.regularDeliveryFee ?? 49,
    appliedOfferCode
  );

  return (
    <section
      id="hostel-feast"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9DDF8] px-3 py-1 text-xs font-extrabold text-[#231937]">
            <Sparkles className="h-3.5 w-3.5 text-[#FF5937]" />
            Interactive Tray Builder
          </span>
          <h2 className="mt-2 font-poster text-[clamp(2.2rem,5vw,3.8rem)] leading-[0.95] text-[#231937]">
            BUILD YOUR <span className="text-[#FF5937]">HOSTEL FEAST.</span>
          </h2>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-[#20172E]/75 sm:text-sm">
          Tap dishes by course to drop them onto your tray. Every item syncs directly with your active CampusDrop cart.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {FEAST_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveTab(cat)}
            className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
              activeTab === cat
                ? "bg-[#231937] text-[#FFCD40]"
                : "border border-[#231937]/15 bg-white text-[#231937] hover:bg-[#E9DDF8]/50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Tray + Selectable Course Cards */}
        <div className="min-w-0 space-y-6 lg:col-span-7">
          <MealTray
            entries={trayEntries}
            onIncrement={addToCart}
            onDecrement={decrementFromCart}
            onRemove={removeFromCart}
          />

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredOptions.map((item) => (
              <div
                key={item.id}
                className="flex min-w-0 items-center justify-between gap-2.5 overflow-hidden rounded-2xl border border-[#231937]/10 bg-white p-3 shadow-xs transition hover:border-[#FF5937]/50"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#FFF5DE]">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <Sparkles className="h-5 w-5 text-[#231937]/30" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-support text-xs font-bold text-[#231937]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#20172E]/60">
                      {item.category} •{" "}
                      <strong className="font-numeric text-[#FF5937]">
                        ₹{item.dropPrice}
                      </strong>{" "}
                      <span className="line-through opacity-55">
                        ₹{item.regularPrice}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label={`Add ${item.name} to hostel tray`}
                  onClick={() => addToCart(item.id)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF5937] text-white shadow-xs transition hover:bg-[#e84b2b] active:scale-90 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Restaurant-Style Expanding Receipt */}
        <div className="min-w-0 lg:col-span-5">
          <div className="sticky top-24">
            <ReceiptPanel
              entries={trayEntries}
              pricing={pricing}
              participantCount={(activeSlot?.participantCount ?? 18) + 1}
              appliedOfferCode={appliedOfferCode}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
