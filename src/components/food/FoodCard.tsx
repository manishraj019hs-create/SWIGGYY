"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Minus, Plus, Clock, Sparkles, Utensils } from "lucide-react";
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
    <article className="cd-card group flex flex-col overflow-hidden rounded-[24px] transition-transform duration-150 hover:-translate-y-0.5">
      <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-[#FFF5DE]">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <Utensils className="h-10 w-10 text-[#231937]/30" />
        )}
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span
            title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
            className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/95 shadow-sm"
          >
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border ${
                item.isVeg ? "border-emerald-700" : "border-[#FF5937]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  item.isVeg ? "bg-emerald-700" : "bg-[#FF5937]"
                }`}
              />
            </span>
          </span>
          {item.isPopular && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#231937] px-2.5 py-1 text-[10px] font-extrabold text-[#FFCD40]">
              <Sparkles className="h-3 w-3" />
              Campus Fav
            </span>
          )}
        </div>

        <div className="font-numeric absolute bottom-3 right-3 rounded-full bg-[#BDEB87] px-2.5 py-1 text-xs font-extrabold text-[#231937] shadow-sm">
          Save ₹{savings}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="mb-1 flex items-center justify-between gap-2 text-xs text-[#20172E]/65">
            <span className="truncate font-semibold">{item.restaurant.name}</span>
            <span className="font-numeric inline-flex shrink-0 items-center gap-1">
              <Clock className="h-3 w-3" />
              {item.prepTimeMins}m
            </span>
          </div>

          <h3 className="font-support text-base font-extrabold leading-snug text-[#231937]">
            {item.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#20172E]/70">
            {item.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#231937]/10 pt-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-numeric text-lg font-extrabold text-[#231937]">
                ₹{item.dropPrice}
              </span>
              <span className="font-numeric text-xs font-medium text-[#20172E]/45 line-through">
                ₹{item.regularPrice}
              </span>
            </div>
            <span className="text-[10px] font-medium text-[#20172E]/55">
              Est. pooled drop price
            </span>
          </div>

          {qty === 0 ? (
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => addToCart(item.id)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#FF5937] px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#e84b2b] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </motion.button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full bg-[#231937] px-2 py-1 text-white">
              <button
                type="button"
                aria-label={`Decrease quantity of ${item.name}`}
                onClick={() => decrementFromCart(item.id)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="font-numeric min-w-[18px] text-center text-xs font-bold text-[#FFCD40]">
                {qty}
              </span>
              <button
                type="button"
                aria-label={`Increase quantity of ${item.name}`}
                onClick={() => addToCart(item.id)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFCD40] text-[#231937] transition hover:opacity-90 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
