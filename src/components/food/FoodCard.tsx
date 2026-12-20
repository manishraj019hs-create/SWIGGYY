"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Minus, Plus, Clock, Sparkles } from "lucide-react";
import type { SwiggyMenuCatalogItem } from "@/lib/swiggy-mcp/types";
import { useCampusStore } from "@/store/useCampusStore";

interface FoodCardProps {
  item: SwiggyMenuCatalogItem;
}

export function FoodCard({ item }: FoodCardProps) {
  const { cart, addToCart, decrementFromCart } = useCampusStore();
  const entry = cart.find((c) => c.menuItemId === item.id);
  const qty = entry?.quantity ?? 0;
  const savings = item.regularPrice - item.dropPrice;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="cd-card group flex flex-col overflow-hidden rounded-[22px] transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F2EFE6]">
        <Image
          src={item.imageUrl}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          {/* Veg / Non-Veg Symbol */}
          <span
            title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
            className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#FAF9F5]/95 shadow-sm"
          >
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border ${
                item.isVeg ? "border-[#103E36]" : "border-[#FF632C]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  item.isVeg ? "bg-[#103E36]" : "bg-[#FF632C]"
                }`}
              />
            </span>
          </span>
          {item.isPopular && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#103E36] px-2.5 py-1 text-[11px] font-semibold text-[#C5F17D]">
              <Sparkles className="h-3 w-3" />
              Hostel Fav
            </span>
          )}
        </div>

        <div className="absolute bottom-3 right-3 rounded-full bg-[#C5F17D] px-2.5 py-1 font-numeric text-xs font-extrabold text-[#103E36] shadow-sm">
          Save ₹{savings}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="mb-1 flex items-center justify-between gap-2 text-xs text-[#182B26]/65">
            <span className="font-medium truncate">{item.restaurant.name}</span>
            <span className="inline-flex shrink-0 items-center gap-1 font-numeric">
              <Clock className="h-3 w-3" />
              {item.prepTimeMins}m
            </span>
          </div>

          <h3 className="font-display text-base font-bold leading-snug text-[#182B26]">
            {item.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#182B26]/70">
            {item.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#182B26]/8 pt-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-numeric text-lg font-extrabold text-[#103E36]">
                ₹{item.dropPrice}
              </span>
              <span className="font-numeric text-xs font-medium text-[#182B26]/45 line-through">
                ₹{item.regularPrice}
              </span>
            </div>
            <span className="text-[10px] font-medium text-[#182B26]/55">
              Est. pooled drop price
            </span>
          </div>

          {qty === 0 ? (
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => addToCart(item.id)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF632C] px-4 py-2 text-xs font-bold text-[#FAF9F5] shadow-sm transition-colors hover:bg-[#e85521] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </motion.button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full bg-[#103E36] px-2 py-1 text-[#FAF9F5]">
              <button
                type="button"
                aria-label={`Decrease quantity of ${item.name}`}
                onClick={() => decrementFromCart(item.id)}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="font-numeric min-w-[18px] text-center text-xs font-bold">
                {qty}
              </span>
              <button
                type="button"
                aria-label={`Increase quantity of ${item.name}`}
                onClick={() => addToCart(item.id)}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C5F17D] text-[#103E36] transition hover:opacity-90 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
