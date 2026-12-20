"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  Minus,
  ArrowUpDown,
  Utensils,
  Sparkles,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import {
  filterCatalogWithSmartIntent,
  parseSmartStudentQuery,
} from "@/lib/swiggy-mcp/smart-search";
import type { SwiggyMenuCatalogItem } from "@/lib/swiggy-mcp/types";

const MENU_CHAPTERS = [
  "All",
  "Under ₹79",
  "Under ₹99",
  "Under ₹149",
  "Late Night",
  "Mess Add-ons",
  "Student Combos",
  "Vegetarian",
  "Non-Vegetarian",
  "Beverages",
] as const;

type MenuChapter = (typeof MENU_CHAPTERS)[number];

function matchesChapter(item: SwiggyMenuCatalogItem, chapter: MenuChapter) {
  switch (chapter) {
    case "Under ₹79":
      return item.dropPrice <= 79;
    case "Under ₹99":
      return item.dropPrice <= 99;
    case "Under ₹149":
      return item.dropPrice <= 149;
    case "Late Night":
      return (
        item.category === "Snacks" ||
        item.category === "Beverages" ||
        item.category === "Desserts"
      );
    case "Mess Add-ons":
      return item.category === "Roti" || item.category === "Curry" || item.dropPrice <= 95;
    case "Student Combos":
      return (
        item.name.toLowerCase().includes("combo") ||
        item.name.toLowerCase().includes("thali") ||
        item.name.includes("+")
      );
    case "Vegetarian":
      return item.isVeg;
    case "Non-Vegetarian":
      return !item.isVeg;
    case "Beverages":
      return (
        item.category === "Beverages" ||
        item.name.toLowerCase().includes("chai") ||
        item.name.toLowerCase().includes("coffee")
      );
    default:
      return true;
  }
}

export function InteractiveMenuBook() {
  const {
    initialized,
    menuItems,
    cart,
    addToCart,
    decrementFromCart,
    mcpMetadata,
  } = useCampusStore();
  const [chapter, setChapter] = useState<MenuChapter>("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"POPULAR" | "PRICE_ASC" | "SAVINGS_DESC">(
    "POPULAR"
  );
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [turnDirection, setTurnDirection] = useState<1 | -1>(1);

  const smartIntent = useMemo(
    () => (search.trim() ? parseSmartStudentQuery(search) : null),
    [search]
  );

  const filtered = useMemo(() => {
    const chapterFiltered = menuItems.filter((item) =>
      matchesChapter(item, chapter)
    );

    const base = smartIntent
      ? filterCatalogWithSmartIntent(chapterFiltered, smartIntent).items
      : chapterFiltered;

    if (sortBy === "PRICE_ASC") {
      return [...base].sort((a, b) => a.dropPrice - b.dropPrice);
    }
    if (sortBy === "SAVINGS_DESC") {
      return [...base].sort(
        (a, b) =>
          b.regularPrice - b.dropPrice - (a.regularPrice - a.dropPrice)
      );
    }
    return [...base].sort((a, b) => Number(b.isPopular) - Number(a.isPopular));
  }, [menuItems, chapter, smartIntent, sortBy]);

  // Desktop 2-page spread: 4 items per spread (2 on left page, 2 on right page)
  const itemsPerSpread = 4;
  const totalSpreads = Math.max(1, Math.ceil(filtered.length / itemsPerSpread));
  const safeSpread = Math.min(spreadIndex, totalSpreads - 1);
  const currentSpreadItems = filtered.slice(
    safeSpread * itemsPerSpread,
    safeSpread * itemsPerSpread + itemsPerSpread
  );
  const leftPageItems = currentSpreadItems.slice(0, 2);
  const rightPageItems = currentSpreadItems.slice(2, 4);

  function goSpread(dir: 1 | -1) {
    setTurnDirection(dir);
    setSpreadIndex((prev) =>
      Math.max(0, Math.min(totalSpreads - 1, prev + dir))
    );
  }

  function renderDishRow(item: SwiggyMenuCatalogItem) {
    const qty = cart.find((c) => c.menuItemId === item.id)?.quantity ?? 0;
    const saved = Math.max(0, item.regularPrice - item.dropPrice);
    const unavailable = item.inStock === false;
    const isLive = item.source === "LIVE_SWIGGY_MCP";

    return (
      <div
        key={item.id}
        className={`flex min-w-0 items-center justify-between gap-2.5 overflow-hidden rounded-2xl border border-[#231937]/10 bg-[#FFF5DE]/65 p-3 ${
          unavailable ? "opacity-60" : ""
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-xs">
            {item.imageUrl ? (
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              <Utensils className="h-6 w-6 text-[#231937]/35" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-flex h-3 w-3 shrink-0 items-center justify-center rounded-[2px] border ${
                  item.isVeg ? "border-emerald-700" : "border-[#FF5937]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    item.isVeg ? "bg-emerald-700" : "bg-[#FF5937]"
                  }`}
                />
              </span>
              <h3 className="truncate font-support text-sm font-bold text-[#231937]">
                {item.name}
              </h3>
            </div>
            <p className="mt-0.5 line-clamp-1 text-[11px] text-[#20172E]/75">
              {item.restaurant.name} • {item.description}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2 font-numeric text-xs">
              <span className="font-extrabold text-[#231937]">
                ₹{item.dropPrice}
              </span>
              {!isLive && (
                <span className="text-[#20172E]/65 line-through">
                  ₹{item.regularPrice}
                </span>
              )}
              {isLive ? (
                <span className="rounded-full bg-[#E9DDF8] px-2 py-0.5 text-[10px] font-bold text-[#231937]">
                  Menu Price
                </span>
              ) : (
                <span className="rounded-full bg-[#BDEB87] px-2 py-0.5 text-[10px] font-extrabold text-[#231937]">
                  Est. Save ₹{saved}
                </span>
              )}
              {(item.hasVariants || item.hasAddons) && (
                <span className="text-[10px] font-semibold text-[#FF5937]">
                  Customizable
                </span>
              )}
            </div>
          </div>
        </div>

        {unavailable ? (
          <span className="shrink-0 rounded-full bg-[#231937]/10 px-3 py-1.5 text-[11px] font-bold text-[#231937]/60">
            Out of stock
          </span>
        ) : qty === 0 ? (
          <button
            type="button"
            onClick={() => addToCart(item.id)}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full bg-[#FF5937] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#e84b2b] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        ) : (
          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#231937] px-2 py-1 text-white">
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
    );
  }

  return (
    <section
      id="menu-book"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16"
    >
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCD40] px-3 py-1 text-xs font-extrabold text-[#231937]">
            <BookOpen className="h-3.5 w-3.5" />
            Interactive Campus Menu Book
          </span>
          <h2 className="mt-2 font-poster text-[clamp(2.2rem,5vw,3.8rem)] leading-[0.95] text-[#231937]">
            FLIP THE <span className="text-[#FF5937]">DEOGHAR MENU.</span>
          </h2>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#20172E]/45" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSpreadIndex(0);
              }}
              placeholder='Try: "veg dinner under ₹150"'
              className="min-h-[44px] w-full rounded-full border border-[#231937]/15 bg-white pl-10 pr-4 text-xs font-medium text-[#231937] sm:w-72"
            />
          </div>

          <label className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#231937]/15 bg-white px-3.5 text-xs font-bold text-[#231937]">
            <ArrowUpDown className="h-3.5 w-3.5 text-[#FF5937]" />
            <select
              aria-label="Sort menu dishes"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "POPULAR" | "PRICE_ASC" | "SAVINGS_DESC"
                )
              }
              className="bg-transparent text-xs font-bold focus:outline-none cursor-pointer"
            >
              <option value="POPULAR">Sort: Popular</option>
              <option value="PRICE_ASC">Price: Low to High</option>
              <option value="SAVINGS_DESC">Highest Savings</option>
            </select>
          </label>
        </div>
      </div>

      {/* Chapter Navigation Chips */}
      <div className="mb-3 flex gap-2 overflow-x-auto pb-2">
        {MENU_CHAPTERS.map((chap) => (
          <button
            key={chap}
            type="button"
            onClick={() => {
              setChapter(chap);
              setSpreadIndex(0);
            }}
            className={`min-h-[40px] shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
              chapter === chap
                ? "bg-[#231937] text-[#FFCD40] shadow-xs"
                : "border border-[#231937]/12 bg-white text-[#231937] hover:bg-[#E9DDF8]"
            }`}
          >
            {chap}
          </button>
        ))}
      </div>

      {/* Smart Intent Feedback + Data Source Subtle Badge */}
      {(smartIntent || mcpMetadata) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          {smartIntent ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9DDF8] px-3 py-1 font-bold text-[#231937]">
              <Sparkles className="h-3 w-3 text-[#FF5937]" />
              Smart Search: {smartIntent.summaryLabel}
            </span>
          ) : (
            <span />
          )}
          {mcpMetadata && (
            <span className="font-semibold text-[#20172E]/60">
              Source: {mcpMetadata.statusLabel}
            </span>
          )}
        </div>
      )}

      {!initialized && menuItems.length === 0 ? (
        <div
          aria-busy="true"
          aria-label="Loading campus menu"
          className="grid min-h-[540px] gap-4 lg:grid-cols-2"
        >
          {[0, 1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="cd-card h-28 animate-pulse rounded-2xl bg-white/75 p-4"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="cd-card rounded-[28px] p-10 text-center">
          <p className="font-poster text-2xl text-[#231937]">
            NO DISHES IN THIS CHAPTER
          </p>
          <p className="mt-1 text-xs text-[#20172E]/65">
            Clear your search or switch chapters to browse the full campus menu.
          </p>
          <button
            type="button"
            onClick={() => {
              setChapter("All");
              setSearch("");
            }}
            className="mt-4 min-h-[42px] rounded-full bg-[#FF5937] px-5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Show All Dishes
          </button>
        </div>
      ) : (
        <>
          {/* DESKTOP TWO-PAGE 3D BOOK SPREAD */}
          <div className="hidden lg:block" style={{ perspective: "1800px" }}>
            <motion.div
              initial={{ opacity: 0, rotateX: 8, y: 24 }}
              whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden rounded-[32px] border-2 border-[#231937] bg-[#231937] p-3 shadow-2xl"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${chapter}-${safeSpread}-${sortBy}-${search}`}
                  initial={{
                    opacity: 0,
                    rotateY: turnDirection > 0 ? 12 : -12,
                  }}
                  animate={{ opacity: 1, rotateY: 0 }}
                  exit={{
                    opacity: 0,
                    rotateY: turnDirection > 0 ? -12 : 12,
                  }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-2 overflow-hidden rounded-[24px] bg-[#FFFFFF]"
                >
                  {/* Left Book Page */}
                  <div className="border-r border-[#231937]/12 bg-gradient-to-l from-[#FFF5DE]/45 to-white p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#231937]/10 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#20172E]/55">
                      <span>Chapter: {chapter}</span>
                      <span className="font-numeric">
                        Page {safeSpread * 2 + 1}
                      </span>
                    </div>
                    <div className="space-y-3">
                      {leftPageItems.map(renderDishRow)}
                    </div>
                  </div>

                  {/* Right Book Page */}
                  <div className="bg-gradient-to-r from-[#FFF5DE]/45 to-white p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#231937]/10 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#20172E]/55">
                      <span>BIT Deoghar Pooled Rates</span>
                      <span className="font-numeric">
                        Page {safeSpread * 2 + 2}
                      </span>
                    </div>
                    {rightPageItems.length > 0 ? (
                      <div className="space-y-3">
                        {rightPageItems.map(renderDishRow)}
                      </div>
                    ) : (
                      <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-[#231937]/15 text-xs text-[#20172E]/55">
                        End of {chapter} chapter
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Book Turn Controls */}
              <div className="mt-3 flex items-center justify-between px-3 py-1 text-white">
                <button
                  type="button"
                  disabled={safeSpread === 0}
                  onClick={() => goSpread(-1)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold transition hover:bg-white/20 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous Spread
                </button>

                <span className="font-numeric text-xs font-bold text-[#FFCD40]">
                  Spread {safeSpread + 1} of {totalSpreads} ({filtered.length}{" "}
                  dishes)
                </span>

                <button
                  type="button"
                  disabled={safeSpread >= totalSpreads - 1}
                  onClick={() => goSpread(1)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FF5937] px-4 py-1.5 text-xs font-bold transition hover:bg-[#e84b2b] disabled:opacity-35 cursor-pointer"
                >
                  Turn Page
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </div>

          {/* MOBILE & TABLET ACCESSIBLE LIST VIEW */}
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
            {filtered.map(renderDishRow)}
          </div>
        </>
      )}
    </section>
  );
}
