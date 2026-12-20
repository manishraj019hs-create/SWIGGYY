"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, ShoppingBag, ArrowRight, Minus, Plus, Sparkles } from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { calculateOrderPricing } from "@/lib/domain/campus-math";
import { AnimatedPrice } from "@/components/motion/AnimatedPrice";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    menuItems,
    dropSlots,
    selectedDropSlotId,
    appliedOfferCode,
    addToCart,
    decrementFromCart,
    clearCart,
  } = useCampusStore();

  const activeSlot =
    dropSlots.find((s) => s.id === selectedDropSlotId) ?? dropSlots[0];

  const pricedItems = cart
    .map((entry) => {
      const item = menuItems.find((m) => m.id === entry.menuItemId);
      if (!item) return null;
      return {
        entry,
        item,
        priced: {
          menuItemId: item.id,
          quantity: entry.quantity,
          dropPrice: item.dropPrice,
          regularPrice: item.regularPrice,
        },
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const pricing = calculateOrderPricing(
    pricedItems.map((p) => p.priced),
    (activeSlot?.participantCount ?? 18) + 1,
    activeSlot?.regularDeliveryFee ?? 49,
    appliedOfferCode
  );

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 bg-[#231937]/50 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col bg-[#FFF5DE] shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#231937] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FF5937] text-white">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-poster text-lg tracking-wide">
                    YOUR DROP BASKET
                  </h2>
                  <p className="text-[11px] text-[#FFCD40]">
                    {activeSlot ? activeSlot.label : "9:00 PM Campus Drop"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close basket"
                onClick={() => setCartOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {pricedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#E9DDF8] text-[#231937]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="font-poster text-2xl text-[#231937]">
                    BASKET IS EMPTY
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#20172E]/65">
                    Pick dishes from the Orbit Hero, Hostel Feast tray, or Menu Book to pool your delivery.
                  </p>
                  <Link
                    href="/discover"
                    onClick={() => setCartOpen(false)}
                    className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#FF5937] px-5 py-2.5 text-xs font-bold text-white"
                  >
                    Explore Menu
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {pricedItems.map(({ entry, item }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#231937]/10 bg-white p-3"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#FFF5DE]">
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-support text-sm font-bold text-[#231937]">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#20172E]/60">
                            {item.restaurant.name}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 font-numeric text-xs">
                            <span className="font-extrabold text-[#FF5937]">
                              ₹{item.dropPrice * entry.quantity}
                            </span>
                            <span className="text-[#20172E]/40 line-through">
                              ₹{item.regularPrice * entry.quantity}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#231937] px-2 py-1 text-white">
                        <button
                          type="button"
                          onClick={() => decrementFromCart(item.id)}
                          className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-numeric min-w-[16px] text-center text-xs font-bold text-[#FFCD40]">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(item.id)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFCD40] text-[#231937] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-bold text-[#20172E]/60 underline-offset-4 hover:underline cursor-pointer"
                  >
                    Clear basket
                  </button>
                </div>
              )}
            </div>

            {pricedItems.length > 0 && (
              <div className="space-y-3 border-t border-[#231937]/10 bg-white p-5">
                <div className="flex items-center justify-between rounded-2xl bg-[#BDEB87]/65 px-3.5 py-2.5 text-xs font-bold text-[#231937]">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#FF5937]" />
                    Est. collective savings
                  </span>
                  <AnimatedPrice
                    value={pricing.totalSavings}
                    suffix={` (${pricing.savingsPercent}% off)`}
                    className="font-extrabold"
                  />
                </div>

                <div className="space-y-1 text-xs text-[#20172E]/75">
                  <div className="flex justify-between">
                    <span>
                      Pooled Delivery ({(activeSlot?.participantCount ?? 18) + 1}{" "}
                      students)
                    </span>
                    <span className="font-numeric font-bold text-[#231937]">
                      ₹{pricing.pooledDelivery}{" "}
                      <span className="text-[#20172E]/40 line-through">
                        ₹{pricing.regularDelivery}
                      </span>
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Packaging &amp; Est. Taxes</span>
                    <span className="font-numeric font-semibold">
                      ₹{pricing.packagingFee + pricing.taxes}
                    </span>
                  </div>
                  {pricing.offerDiscount > 0 && (
                    <div className="flex justify-between font-bold text-[#FF5937]">
                      <span>Demo Promo ({appliedOfferCode})</span>
                      <span className="font-numeric">-₹{pricing.offerDiscount}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1 text-sm font-extrabold text-[#231937]">
                    <span>Final Payable (Simulated)</span>
                    <AnimatedPrice value={pricing.finalPayable} />
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#FF5937] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#e84b2b]"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
