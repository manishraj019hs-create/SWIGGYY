"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, Trash2, Utensils } from "lucide-react";
import type { SwiggyMenuCatalogItem } from "@/lib/swiggy-mcp/types";

export interface TrayEntry {
  item: SwiggyMenuCatalogItem;
  quantity: number;
}

interface MealTrayProps {
  entries: TrayEntry[];
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRemove: (id: string) => void;
}

export function MealTray({
  entries,
  onIncrement,
  onDecrement,
  onRemove,
}: MealTrayProps) {
  return (
    <div className="relative overflow-hidden rounded-[30px] border-2 border-[#231937]/12 bg-[#FFF5DE] p-5 shadow-inner sm:p-7">
      {/* Overhead Dining Tray Surface */}
      <div className="mb-4 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#231937] shadow-xs">
          <Utensils className="h-3.5 w-3.5 text-[#FF5937]" />
          Overhead Hostel Dining Tray
        </span>
        <span className="font-numeric text-xs font-bold text-[#20172E]/65">
          {entries.reduce((s, e) => s + e.quantity, 0)} items on tray
        </span>
      </div>

      <div className="relative min-h-[260px] rounded-[24px] border-2 border-dashed border-[#231937]/18 bg-white/75 p-4 sm:p-6">
        {entries.length === 0 ? (
          <div className="flex h-[220px] flex-col items-center justify-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E9DDF8] text-[#231937]">
              <Utensils className="h-7 w-7" />
            </div>
            <p className="mt-3 font-poster text-xl text-[#231937]">
              YOUR HOSTEL TRAY IS EMPTY
            </p>
            <p className="mt-1 max-w-xs text-xs text-[#20172E]/65">
              Tap dishes below to drop plates onto your tray and watch the live receipt build in real time.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <AnimatePresence>
              {entries.map(({ item, quantity }) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: -28, scale: 0.72 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.65 }}
                  transition={{ type: "spring", stiffness: 280, damping: 18 }}
                  className="group relative flex flex-col items-center rounded-2xl bg-[#FFF5DE]/75 p-3 text-center border border-[#231937]/10"
                >
                  <button
                    type="button"
                    aria-label={`Remove ${item.name} from tray`}
                    onClick={() => onRemove(item.id)}
                    className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-[#20172E]/55 opacity-80 transition hover:bg-[#FF5937] hover:text-white cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>

                  <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-white shadow-md">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>

                  <span className="mt-2 line-clamp-1 font-support text-xs font-bold text-[#231937]">
                    {item.name}
                  </span>
                  <span className="font-numeric text-[11px] font-bold text-[#FF5937]">
                    ₹{item.dropPrice * quantity}
                  </span>

                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#231937] px-2 py-0.5 text-white">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name}`}
                      onClick={() => onDecrement(item.id)}
                      className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="font-numeric min-w-[18px] text-xs font-extrabold text-[#FFCD40]">
                      ×{quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.name}`}
                      onClick={() => onIncrement(item.id)}
                      className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
