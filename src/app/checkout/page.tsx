"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  Users,
  Footprints,
  ArrowRight,
  Sparkles,
  QrCode,
  Radar,
  Minus,
  Plus,
} from "lucide-react";
import { useCampusStore, type StudentOrderDTO } from "@/store/useCampusStore";
import {
  CAMPUS_CONTEXT,
  calculateOrderPricing,
} from "@/lib/domain/campus-math";
import { AnimatedPrice } from "@/components/motion/AnimatedPrice";

export default function CheckoutPage() {
  const {
    cart,
    menuItems,
    dropSlots,
    selectedDropSlotId,
    selectedHostel,
    appliedOfferCode,
    selectDropSlot,
    addToCart,
    decrementFromCart,
    placeOrder,
    isMutating,
  } = useCampusStore();

  const [studentName, setStudentName] = useState("Aarav Sharma");
  const [studentRollNo, setStudentRollNo] = useState("BTECH/60042/23");
  const [hostelName, setHostelName] = useState<string>(selectedHostel);
  const [pickupMode, setPickupMode] = useState<"SELF" | "BUDDY">("SELF");
  const [walkingMins, setWalkingMins] = useState<number>(
    CAMPUS_CONTEXT.defaultWalkingMins
  );
  const [buddyName, setBuddyName] = useState("Rohan Verma");
  const [buddyRollNo, setBuddyRollNo] = useState("BTECH/60019/23");
  const [buddyHostel, setBuddyHostel] = useState<string>(selectedHostel);
  const [paymentMethod, setPaymentMethod] = useState<"UPI_SIM" | "WALLET_SIM">(
    "UPI_SIM"
  );
  const [confirmedOrder, setConfirmedOrder] = useState<StudentOrderDTO | null>(
    null
  );

  const activeSlot =
    dropSlots.find((s) => s.id === selectedDropSlotId) ?? dropSlots[0];

  const cartDetails = useMemo(() => {
    return cart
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
  }, [cart, menuItems]);

  const pricing = calculateOrderPricing(
    cartDetails.map((d) => d.priced),
    (activeSlot?.participantCount ?? 18) + 1,
    activeSlot?.regularDeliveryFee ?? 49,
    appliedOfferCode
  );

  async function handleConfirmSimulatedOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!activeSlot) return;
    const created = await placeOrder({
      studentName,
      studentRollNo,
      hostelName,
      dropSlotId: activeSlot.id,
      pickupMode,
      walkingMins,
      buddyName: pickupMode === "BUDDY" ? buddyName : undefined,
      buddyRollNo: pickupMode === "BUDDY" ? buddyRollNo : undefined,
      buddyHostel: pickupMode === "BUDDY" ? buddyHostel : undefined,
    });
    if (created) {
      setConfirmedOrder(created);
    }
  }

  if (confirmedOrder) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="mx-auto max-w-2xl px-4 py-10 sm:px-6"
      >
        <div className="overflow-hidden rounded-[32px] border-2 border-[#231937] bg-white shadow-2xl">
          <div className="bg-[#231937] p-6 text-center text-white sm:p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#BDEB87] text-[#231937]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <span className="mt-4 inline-block rounded-full bg-[#FFCD40] px-3 py-1 text-[11px] font-extrabold text-[#231937]">
              Simulated Payment Confirmed • No Real Charge
            </span>
            <h1 className="mt-3 font-poster text-3xl sm:text-4xl">
              ORDER {confirmedOrder.orderCode} CONFIRMED!
            </h1>
            <p className="mt-2 text-xs text-[#E9DDF8]/80 sm:text-sm">
              Joined{" "}
              <strong className="text-[#FFCD40]">
                {confirmedOrder.dropSlot.label}
              </strong>{" "}
              with {confirmedOrder.dropSlot.participantCount} BIT Deoghar
              students.
            </p>
          </div>

          <div className="p-6 space-y-6 sm:p-8">
            <div className="grid gap-3 rounded-2xl bg-[#FFF5DE] p-4 sm:grid-cols-3">
              <div>
                <p className="text-[11px] font-bold uppercase text-[#20172E]/55">
                  Simulated Paid
                </p>
                <p className="font-numeric text-2xl font-extrabold text-[#231937]">
                  ₹{confirmedOrder.finalPayable}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-[#20172E]/55">
                  Est. Total Saved
                </p>
                <p className="font-numeric text-2xl font-extrabold text-[#FF5937]">
                  ₹{confirmedOrder.totalSavings}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-[#20172E]/55">
                  Coordination
                </p>
                <p className="font-support text-sm font-extrabold text-[#231937]">
                  {confirmedOrder.pickupMode === "BUDDY"
                    ? "Buddy QR Ready"
                    : `WalkSync (${confirmedOrder.walkingMins}m)`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/walksync"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#FF5937] px-5 py-3 text-xs font-bold text-white shadow-sm"
              >
                <Footprints className="h-4 w-4" />
                Activate WalkSync (650m)
              </Link>
              <Link
                href="/track"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#231937] px-5 py-3 text-xs font-bold text-[#FFCD40]"
              >
                <Radar className="h-4 w-4" />
                Live Order Tracking
              </Link>
              {confirmedOrder.pickupMode === "BUDDY" && (
                <Link
                  href="/buddy"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#BDEB87] px-5 py-3 text-xs font-bold text-[#231937]"
                >
                  <QrCode className="h-4 w-4" />
                  View Buddy Pass Ticket
                </Link>
              )}
            </div>
          </div>
          <div className="cd-ticket-edge h-3 w-full" />
        </div>
      </motion.div>
    );
  }

  if (cartDetails.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <div className="cd-card rounded-[30px] p-8">
          <h1 className="font-poster text-3xl text-[#231937]">
            YOUR DROP BASKET IS EMPTY
          </h1>
          <p className="mt-2 text-sm text-[#20172E]/70">
            Add meals from the Food Orbit, Hostel Feast tray, or Menu Book to inspect your pooled checkout breakdown.
          </p>
          <Link
            href="/discover"
            className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#FF5937] px-6 py-3 text-sm font-bold text-white"
          >
            Explore Campus Menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleConfirmSimulatedOrder}
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12 space-y-6"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCD40] px-3 py-1 text-xs font-extrabold text-[#231937]">
          Independent Student Order • Pooled BIT Gate Drop
        </span>
        <h1 className="mt-2 font-poster text-[clamp(2.2rem,5vw,3.6rem)] leading-[0.95] text-[#231937]">
          CHECKOUT &amp; <span className="text-[#FF5937]">PICKUP SYNC.</span>
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Items + Student Details + Pickup Method + Simulated Payment */}
        <div className="space-y-5 lg:col-span-7">
          {/* Selected Items with Images & Quantity Controls */}
          <div className="cd-card rounded-[28px] p-5 space-y-3">
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              1. Selected Dishes
            </h2>
            {cartDetails.map(({ entry, item }) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-[#FFF5DE]/65 p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white">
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
                    <p className="font-numeric text-xs font-bold text-[#FF5937]">
                      ₹{item.dropPrice * entry.quantity}
                    </p>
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
          </div>

          {/* Student & Slot */}
          <div className="cd-card rounded-[28px] p-5 space-y-4">
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              2. Student Details &amp; Campus Drop Slot
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-bold text-[#231937]">
                Full Name
                <input
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#231937]/15 bg-[#FFF5DE]/60 px-3.5 py-2 text-sm font-medium"
                />
              </label>
              <label className="block text-xs font-bold text-[#231937]">
                BIT Roll Number
                <input
                  required
                  value={studentRollNo}
                  onChange={(e) => setStudentRollNo(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#231937]/15 bg-[#FFF5DE]/60 px-3.5 py-2 font-numeric text-sm font-medium"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-bold text-[#231937]">
                Hostel
                <select
                  value={hostelName}
                  onChange={(e) => setHostelName(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#231937]/15 bg-[#FFF5DE]/60 px-3.5 py-2 text-sm font-medium"
                >
                  {CAMPUS_CONTEXT.hostels.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-bold text-[#231937]">
                Campus Delivery Slot
                <select
                  value={activeSlot?.id ?? ""}
                  onChange={(e) => selectDropSlot(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#231937]/15 bg-[#FFF5DE]/60 px-3.5 py-2 text-sm font-medium"
                >
                  {dropSlots.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {slot.label} ({slot.participantCount} joined • ₹
                      {slot.pooledDeliveryFee})
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Pickup Mode + Walking Time + Payment Method */}
          <div className="cd-card rounded-[28px] p-5 space-y-4">
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              3. Pickup Method &amp; Simulated Payment
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPickupMode("SELF")}
                className={`min-h-[82px] rounded-2xl border p-4 text-left transition cursor-pointer ${
                  pickupMode === "SELF"
                    ? "border-[#231937] bg-[#231937] text-white"
                    : "border-[#231937]/15 bg-[#FFF5DE]/60 text-[#231937]"
                }`}
              >
                <div className="flex items-center gap-2 font-support text-sm font-extrabold">
                  <UserCheck className="h-4 w-4 text-[#BDEB87]" />
                  Self Pickup + WalkSync
                </div>
                <p className="mt-1 text-xs opacity-75">
                  Timed 650m walk to BIT Main Gate.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPickupMode("BUDDY")}
                className={`min-h-[82px] rounded-2xl border p-4 text-left transition cursor-pointer ${
                  pickupMode === "BUDDY"
                    ? "border-[#231937] bg-[#231937] text-white"
                    : "border-[#231937]/15 bg-[#FFF5DE]/60 text-[#231937]"
                }`}
              >
                <div className="flex items-center gap-2 font-support text-sm font-extrabold">
                  <Users className="h-4 w-4 text-[#FF5937]" />
                  Buddy Pickup QR
                </div>
                <p className="mt-1 text-xs opacity-75">
                  Single-use QR ticket for a friend.
                </p>
              </button>
            </div>

            {pickupMode === "SELF" ? (
              <div className="rounded-2xl bg-[#FFF5DE] p-4">
                <div className="flex justify-between text-xs font-bold text-[#231937]">
                  <span>Your 650m Walking Time</span>
                  <span className="font-numeric text-[#FF5937]">
                    {walkingMins} mins
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={14}
                  value={walkingMins}
                  onChange={(e) => setWalkingMins(Number(e.target.value))}
                  className="mt-2 w-full accent-[#FF5937]"
                />
              </div>
            ) : (
              <div className="grid gap-3 rounded-2xl bg-[#FFF5DE] p-4 sm:grid-cols-3">
                <input
                  required
                  value={buddyName}
                  onChange={(e) => setBuddyName(e.target.value)}
                  placeholder="Buddy Name"
                  className="min-h-[42px] rounded-xl border border-[#231937]/15 bg-white px-3 text-xs font-semibold"
                />
                <input
                  required
                  value={buddyRollNo}
                  onChange={(e) => setBuddyRollNo(e.target.value)}
                  placeholder="Roll Number"
                  className="min-h-[42px] rounded-xl border border-[#231937]/15 bg-white px-3 font-numeric text-xs font-semibold"
                />
                <select
                  value={buddyHostel}
                  onChange={(e) => setBuddyHostel(e.target.value)}
                  className="min-h-[42px] rounded-xl border border-[#231937]/15 bg-white px-3 text-xs font-semibold"
                >
                  {CAMPUS_CONTEXT.hostels.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "UPI_SIM", label: "Simulated UPI (GPay / PhonePe)" },
                  { id: "WALLET_SIM", label: "Simulated Campus Wallet" },
                ] as const
              ).map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                    paymentMethod === pm.id
                      ? "bg-[#FFCD40] text-[#231937]"
                      : "border border-[#231937]/15 bg-white text-[#231937]"
                  }`}
                >
                  {pm.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Transparent Bill & Confirm */}
        <div className="lg:col-span-5">
          <div className="cd-card sticky top-24 overflow-hidden rounded-[30px]">
            <div className="bg-[#231937] px-6 py-4 text-white">
              <h2 className="font-poster text-2xl tracking-wide">
                TRANSPARENT BILL SUMMARY
              </h2>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-2 text-xs text-[#20172E]/80">
                <div className="flex justify-between">
                  <span>Food Subtotal</span>
                  <span className="font-numeric font-bold">
                    ₹{pricing.itemsTotal}
                  </span>
                </div>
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
                  <span>Batch Packaging &amp; Est. Taxes</span>
                  <span className="font-numeric font-semibold">
                    ₹{pricing.packagingFee + pricing.taxes}
                  </span>
                </div>
                {pricing.offerDiscount > 0 && (
                  <div className="flex justify-between font-bold text-[#FF5937]">
                    <span>Illustrative Coupon ({appliedOfferCode})</span>
                    <span className="font-numeric">
                      -₹{pricing.offerDiscount}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-[#BDEB87] px-4 py-3 text-[#231937]">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                  <Sparkles className="h-4 w-4 text-[#FF5937]" />
                  Total Estimated Savings
                </span>
                <AnimatedPrice
                  value={pricing.totalSavings}
                  suffix={` (${pricing.savingsPercent}%)`}
                  className="text-base font-extrabold"
                />
              </div>

              <div className="flex items-baseline justify-between border-t border-[#231937]/10 pt-3">
                <span className="font-support text-sm font-bold text-[#231937]">
                  Final Payable
                </span>
                <AnimatedPrice
                  value={pricing.finalPayable}
                  className="text-3xl font-extrabold text-[#231937]"
                />
              </div>

              <div className="flex items-start gap-2 rounded-2xl bg-[#FFF5DE] p-3 text-[11px] text-[#20172E]/75">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5937]" />
                <span>
                  <strong>Simulated Checkout:</strong> Records order in local SQLite. Zero real payments processed.
                </span>
              </div>

              <button
                type="submit"
                disabled={isMutating}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#FF5937] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#e84b2b] disabled:opacity-50 cursor-pointer"
              >
                {isMutating
                  ? "Confirming Drop Order..."
                  : `Confirm Simulated Payment • ₹${pricing.finalPayable}`}
              </button>
            </div>
            <div className="cd-ticket-edge h-3 w-full" />
          </div>
        </div>
      </div>
    </form>
  );
}
