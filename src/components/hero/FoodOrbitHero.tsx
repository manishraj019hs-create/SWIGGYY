"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, Users, Flame, Check } from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { RotatingFoodPlate } from "./RotatingFoodPlate";
import { AnimatedPrice } from "@/components/motion/AnimatedPrice";
import { LiveCountdownText } from "@/components/motion/LiveCountdownText";

const ORBIT_DISH_NAMES = [
  "Chicken Biryani",
  "Paneer Rice Bowl",
  "Chicken Roll",
  "Rajma Chawal",
  "Momos",
  "Veg Thali",
  "Fried Rice",
  "Chole Rice Bowl",
];

export function FoodOrbitHero() {
  const {
    menuItems,
    dropSlots,
    selectedDropSlotId,
    addToCart,
    setCartOpen,
    showToast,
  } = useCampusStore();

  const orbitDishes = useMemo(() => {
    const matched = ORBIT_DISH_NAMES.map((name) =>
      menuItems.find((m) => m.name.toLowerCase() === name.toLowerCase())
    ).filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (matched.length >= 6) return matched;
    return menuItems.slice(0, 8);
  }, [menuItems]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const activeSlot =
    dropSlots.find((s) => s.id === selectedDropSlotId) ?? dropSlots[0];

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA" ||
        orbitDishes.length === 0
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % orbitDishes.length);
      } else if (e.key === "ArrowLeft") {
        setActiveIndex(
          (prev) => (prev - 1 + orbitDishes.length) % orbitDishes.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [orbitDishes.length]);

  const safeIdx = orbitDishes.length > 0 ? activeIndex % orbitDishes.length : 0;
  const selectedDish = orbitDishes[safeIdx];

  function handleJoinWithDish() {
    if (!selectedDish) return;
    addToCart(selectedDish.id);
    setJustAddedId(selectedDish.id);
    showToast(`${selectedDish.name} added to your CampusDrop basket!`, "success");
    setTimeout(() => setJustAddedId(null), 1300);
    setCartOpen(true);
  }

  return (
    <section className="relative mx-auto max-w-7xl px-4 pb-10 pt-3 sm:px-6 lg:pb-14 lg:pt-6">
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* LEFT SIDE: Editorial Poster Copy + Active Dish Sync + Drop Telemetry */}
        <div className="space-y-5 lg:col-span-6">
          <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-2xl border border-[#231937]/15 bg-white px-3.5 py-1.5 text-xs font-bold text-[#231937] shadow-xs sm:rounded-full">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF5937] animate-pulse" />
            <span>BIT Mesra, Deoghar Campus • Canteen Closes 7 PM</span>
          </div>

          <div>
            <h1 className="font-poster text-[clamp(3rem,6.6vw,5.4rem)] leading-[0.94] text-[#231937]">
              GOOD FOOD.
              <br />
              <span className="text-[#FF5937]">TOGETHER.</span>
              <br />
              FOR LESS.
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#20172E]/80 sm:text-base">
              Join your campus delivery, save on every meal and know exactly
              when to leave your hostel.
            </p>
          </div>

          {/* Synchronized Active Dish Spotlight */}
          {selectedDish && (
            <div className="rounded-[26px] border border-[#231937]/12 bg-white p-4 shadow-md sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#FF5937]">
                    <Flame className="h-3.5 w-3.5" />
                    Selected Orbit Dish • {selectedDish.restaurant.name}
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.h2
                      key={selectedDish.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="mt-1 font-poster text-2xl text-[#231937] sm:text-3xl"
                    >
                      {selectedDish.name}
                    </motion.h2>
                  </AnimatePresence>
                  <p className="mt-1 line-clamp-2 text-xs text-[#20172E]/70">
                    {selectedDish.description}
                  </p>
                </div>

                <div className="text-right">
                  <AnimatedPrice
                    value={selectedDish.dropPrice}
                    className="text-2xl font-extrabold text-[#231937] sm:text-3xl"
                  />
                  <div className="font-numeric text-xs text-[#20172E]/45 line-through">
                    Regular ₹{selectedDish.regularPrice}
                  </div>
                  <span className="mt-1 inline-block rounded-full bg-[#BDEB87] px-2.5 py-0.5 font-numeric text-[10px] font-extrabold text-[#231937]">
                    Save ₹{selectedDish.regularPrice - selectedDish.dropPrice}
                  </span>
                </div>
              </div>

              {/* Live Campus Drop Telemetry Row */}
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-[#FFF5DE] p-3 text-xs">
                <div>
                  <span className="block text-[10px] font-bold uppercase text-[#20172E]/55">
                    Next Drop
                  </span>
                  <span className="font-support font-bold text-[#231937]">
                    {activeSlot?.label.split(" ").slice(0, 2).join(" ") ?? "9:00 PM"}
                  </span>
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[#20172E]/55">
                    <Clock className="h-3 w-3 text-[#FF5937]" />
                    Countdown
                  </span>
                  <LiveCountdownText
                    slotId={activeSlot?.id ?? "default"}
                    cutoffMinutes={activeSlot?.cutoffMinutesFromNow ?? 18}
                    className="block font-extrabold text-[#FF5937]"
                  />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[#20172E]/55">
                    <Users className="h-3 w-3 text-[#231937]" />
                    Students
                  </span>
                  <span className="font-numeric block font-extrabold text-[#231937]">
                    {activeSlot?.participantCount ?? 18} joined
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleJoinWithDish}
              className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[#FF5937] px-7 py-3.5 text-sm font-bold text-white shadow-[0_14px_28px_-10px_rgba(255,89,55,0.65)] transition hover:bg-[#e84b2b] cursor-pointer"
            >
              {justAddedId === selectedDish?.id ? (
                <>
                  <Check className="h-4 w-4" />
                  Added to CampusDrop!
                </>
              ) : (
                <>
                  Join CampusDrop
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </motion.button>

            <Link
              href="/#menu-book"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-full border-2 border-[#231937] bg-transparent px-6 py-3 text-sm font-bold text-[#231937] transition hover:bg-[#231937] hover:text-white"
            >
              Explore Menu
            </Link>
          </div>
        </div>

        {/* RIGHT SIDE: Interactive 8-Dish Rotating Food Orbit */}
        <div className="lg:col-span-6">
          {orbitDishes.length > 0 ? (
            <RotatingFoodPlate
              dishes={orbitDishes}
              activeIndex={safeIdx}
              onSelectIndex={setActiveIndex}
            />
          ) : (
            <div className="mx-auto h-[360px] w-[360px] animate-pulse rounded-full bg-[#E9DDF8]" />
          )}
        </div>
      </div>
    </section>
  );
}
