"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Receipt, Sparkles } from "lucide-react";
import type { OrderPricingBreakdown } from "@/lib/domain/campus-math";
import type { TrayEntry } from "./MealTray";
import { AnimatedPrice } from "@/components/motion/AnimatedPrice";

interface ReceiptPanelProps {
  entries: TrayEntry[];
  pricing: OrderPricingBreakdown;
  participantCount: number;
  appliedOfferCode: string | null;
}

export function ReceiptPanel({
  entries,
  pricing,
  participantCount,
  appliedOfferCode,
}: ReceiptPanelProps) {
  return (
    <motion.div
      layout
      className="relative overflow-hidden rounded-[28px] border border-[#231937]/15 bg-white shadow-xl"
    >
      <div className="bg-[#231937] px-6 py-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[#FFCD40]" />
            <span className="font-poster text-lg tracking-wide">
              HOSTEL FEAST RECEIPT
            </span>
          </div>
          <span className="rounded-full bg-[#BDEB87] px-2.5 py-0.5 font-numeric text-[10px] font-extrabold text-[#231937]">
            LIVE CART SYNC
          </span>
        </div>
        <p className="mt-0.5 text-[11px] text-[#E9DDF8]/75">
          BIT Mesra Deoghar • Pooled across {participantCount} students
        </p>
      </div>

      <div className="space-y-4 p-6">
        {entries.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#20172E]/60">
            Select dishes from the feast categories to preview your transparent student bill.
          </p>
        ) : (
          <div className="space-y-2 border-b border-dashed border-[#231937]/20 pb-3 text-xs">
            {entries.map(({ item, quantity }) => (
              <div key={item.id} className="flex justify-between gap-2">
                <span className="font-medium text-[#20172E]">
                  <strong className="font-numeric text-[#FF5937]">
                    {quantity}×
                  </strong>{" "}
                  {item.name}
                </span>
                <span className="font-numeric shrink-0 font-bold text-[#231937]">
                  ₹{item.dropPrice * quantity}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-2 text-xs text-[#20172E]/80">
          <div className="flex justify-between">
            <span>Food Subtotal</span>
            <span className="font-numeric font-semibold">
              ₹{pricing.itemsTotal}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Batch Packaging</span>
            <span className="font-numeric font-semibold">
              ₹{pricing.packagingFee}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Est. GST &amp; Taxes (5%)</span>
            <span className="font-numeric font-semibold">₹{pricing.taxes}</span>
          </div>
          <div className="flex justify-between">
            <span>Pooled Campus Delivery</span>
            <span className="font-numeric font-bold text-[#231937]">
              ₹{pricing.pooledDelivery}{" "}
              {pricing.regularDelivery > 0 && (
                <span className="text-[#20172E]/40 line-through">
                  ₹{pricing.regularDelivery}
                </span>
              )}
            </span>
          </div>
          <div className="flex justify-between text-[#FF5937] font-bold">
            <span>CampusDrop Pooled Discount</span>
            <span className="font-numeric">
              -₹{pricing.menuSavings + pricing.deliverySavings}
            </span>
          </div>
          {pricing.offerDiscount > 0 && (
            <div className="flex justify-between text-[#231937] font-bold">
              <span>Illustrative Promo ({appliedOfferCode})</span>
              <span className="font-numeric">-₹{pricing.offerDiscount}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-[#BDEB87]/55 px-4 py-3 text-[#231937]">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
            <Sparkles className="h-4 w-4 text-[#FF5937]" />
            Total Estimated Savings
          </span>
          <AnimatedPrice
            value={pricing.totalSavings}
            className="text-base font-extrabold"
          />
        </div>

        <div className="flex items-baseline justify-between border-t border-[#231937]/15 pt-3">
          <span className="font-support text-sm font-bold text-[#231937]">
            Final Payable
          </span>
          <AnimatedPrice
            value={pricing.finalPayable}
            className="text-2xl font-extrabold text-[#231937]"
          />
        </div>

        <Link
          href="/checkout"
          className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition ${
            entries.length > 0
              ? "bg-[#FF5937] text-white shadow-md hover:bg-[#e84b2b]"
              : "pointer-events-none bg-[#231937]/15 text-[#231937]/40"
          }`}
        >
          Proceed to Checkout
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Perforated bottom receipt edge */}
      <div className="cd-ticket-edge h-3 w-full" />
    </motion.div>
  );
}
