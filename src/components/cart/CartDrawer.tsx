"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, ShoppingBag, ArrowRight, Minus, Plus, Sparkles } from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { calculateOrderPricing } from "@/lib/domain/campus-math";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    menuItems,
    dropSlots,
    selectedDropSlotId,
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
    activeSlot?.regularDeliveryFee ?? 49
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
            className="fixed inset-0 z-50 bg-[#182B26]/40 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col bg-[#FAF9F5] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#182B26]/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#103E36] text-[#C5F17D]">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#182B26]">
                    Your Drop Basket
                  </h2>
                  <p className="text-xs text-[#182B26]/65">
                    {activeSlot ? activeSlot.label : "7:30 PM Evening Drop"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close basket"
                onClick={() => setCartOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2EFE6] text-[#182B26] hover:bg-[#182B26]/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {pricedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2EFE6] text-[#103E36]">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <p className="font-display text-base font-bold text-[#182B26]">
                    Your drop basket is empty
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#182B26]/65">
                    Add meals from Deoghar restaurants to split the delivery fee with fellow BIT students.
                  </p>
                  <Link
                    href="/discover"
                    onClick={() => setCartOpen(false)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#FF632C] px-5 py-2.5 text-xs font-bold text-[#FAF9F5]"
                  >
                    Explore Food Discovery
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {pricedItems.map(({ entry, item }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3.5 border border-[#182B26]/8"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-sm font-bold text-[#182B26] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#182B26]/60">
                          {item.restaurant.name}
                        </p>
                        <div className="mt-1 flex items-center gap-2 font-numeric text-xs">
                          <span className="font-bold text-[#103E36]">
                            ₹{item.dropPrice * entry.quantity}
                          </span>
                          <span className="text-[#182B26]/40 line-through">
                            ₹{item.regularPrice * entry.quantity}
                          </span>
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-2 rounded-full bg-[#F2EFE6] px-2 py-1">
                        <button
                          type="button"
                          onClick={() => decrementFromCart(item.id)}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#182B26] shadow-xs cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-numeric min-w-[16px] text-center text-xs font-bold">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(item.id)}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-[#103E36] text-[#C5F17D] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-semibold text-[#182B26]/55 underline-offset-4 hover:underline cursor-pointer"
                  >
                    Clear basket
                  </button>
                </div>
              )}
            </div>

            {pricedItems.length > 0 && (
              <div className="border-t border-[#182B26]/10 bg-white p-5 space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-[#C5F17D]/35 px-3 py-2 text-xs font-semibold text-[#103E36]">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    Estimated collective savings
                  </span>
                  <span className="font-numeric font-extrabold">
                    ₹{pricing.totalSavings} ({pricing.savingsPercent}% off)
                  </span>
                </div>

                <div className="space-y-1 text-xs text-[#182B26]/75">
                  <div className="flex justify-between">
                    <span>Pooled Delivery Share ({(activeSlot?.participantCount ?? 18) + 1} students)</span>
                    <span className="font-numeric font-semibold text-[#103E36]">
                      ₹{pricing.pooledDelivery}{" "}
                      <span className="text-[#182B26]/40 line-through">
                        ₹{pricing.regularDelivery}
                      </span>
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#182B26]">
                    <span>Final Payable (Simulated)</span>
                    <span className="font-numeric">₹{pricing.finalPayable}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FF632C] px-5 py-3.5 text-sm font-bold text-[#FAF9F5] shadow-md transition hover:bg-[#e85521]"
                >
                  Proceed to Independent Checkout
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
