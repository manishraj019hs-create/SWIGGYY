"use client";

import { useMemo, useState } from "react";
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
} from "lucide-react";
import { useCampusStore, type StudentOrderDTO } from "@/store/useCampusStore";
import {
  CAMPUS_CONTEXT,
  calculateOrderPricing,
} from "@/lib/domain/campus-math";

export default function CheckoutPage() {
  const {
    cart,
    menuItems,
    dropSlots,
    selectedDropSlotId,
    selectDropSlot,
    placeOrder,
    isMutating,
  } = useCampusStore();

  const [studentName, setStudentName] = useState("Aarav Sharma");
  const [studentRollNo, setStudentRollNo] = useState("BTECH/60042/23");
  const [hostelName, setHostelName] = useState<string>(CAMPUS_CONTEXT.hostels[0]);
  const [pickupMode, setPickupMode] = useState<"SELF" | "BUDDY">("SELF");
  const [walkingMins, setWalkingMins] = useState<number>(8);
  const [buddyName, setBuddyName] = useState("Rohan Verma");
  const [buddyRollNo, setBuddyRollNo] = useState("BTECH/60019/23");
  const [buddyHostel, setBuddyHostel] = useState<string>(CAMPUS_CONTEXT.hostels[0]);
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
    activeSlot?.regularDeliveryFee ?? 49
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
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-2xl space-y-6"
      >
        <div className="cd-card rounded-[28px] p-6 text-center sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#C5F17D] text-[#103E36]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-[#103E36] px-3 py-1 text-[11px] font-bold text-[#C5F17D]">
            Simulated Payment Confirmed • No Real Charge
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-[#182B26] sm:text-3xl">
            Order {confirmedOrder.orderCode} Joined the Drop!
          </h1>
          <p className="mt-2 text-sm text-[#182B26]/75">
            Pooled into{" "}
            <strong className="text-[#103E36]">
              {confirmedOrder.dropSlot.label}
            </strong>{" "}
            with {confirmedOrder.dropSlot.participantCount} BIT Deoghar students.
          </p>

          <div className="mt-6 grid gap-3 rounded-2xl bg-[#FAF9F5] p-4 text-left sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold text-[#182B26]/60">
                Simulated Paid
              </p>
              <p className="font-numeric text-xl font-extrabold text-[#182B26]">
                ₹{confirmedOrder.finalPayable}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#182B26]/60">
                Est. Total Saved
              </p>
              <p className="font-numeric text-xl font-extrabold text-[#103E36]">
                ₹{confirmedOrder.totalSavings}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#182B26]/60">
                Pickup Mode
              </p>
              <p className="font-display text-sm font-extrabold text-[#FF632C]">
                {confirmedOrder.pickupMode === "BUDDY"
                  ? "Buddy Pass Active"
                  : "Self at Main Gate"}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/walksync"
              className="inline-flex items-center gap-2 rounded-full bg-[#FF632C] px-5 py-3 text-xs font-bold text-[#FAF9F5] shadow-sm"
            >
              <Footprints className="h-4 w-4" />
              Open 650m WalkSync
            </Link>
            <Link
              href="/track"
              className="inline-flex items-center gap-2 rounded-full bg-[#103E36] px-5 py-3 text-xs font-bold text-[#FAF9F5]"
            >
              <Radar className="h-4 w-4" />
              Track Live Order
            </Link>
            {confirmedOrder.pickupMode === "BUDDY" && (
              <Link
                href="/buddy"
                className="inline-flex items-center gap-2 rounded-full bg-[#C5F17D] px-5 py-3 text-xs font-bold text-[#103E36]"
              >
                <QrCode className="h-4 w-4" />
                View Buddy QR Pass
              </Link>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  if (cartDetails.length === 0) {
    return (
      <div className="mx-auto max-w-xl cd-card rounded-[28px] p-8 text-center">
        <h1 className="font-display text-2xl font-extrabold text-[#182B26]">
          Your Drop Basket is Empty
        </h1>
        <p className="mt-2 text-sm text-[#182B26]/70">
          Pick an individual meal from Food Discovery to see your pooled CampusDrop savings breakdown.
        </p>
        <Link
          href="/discover"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#FF632C] px-6 py-3 text-sm font-bold text-[#FAF9F5]"
        >
          Discover Meals
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleConfirmSimulatedOrder} className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C5F17D]/60 px-3 py-1 text-[11px] font-bold text-[#103E36]">
          Independent Order • Pooled Main Gate Delivery
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#182B26] sm:text-3xl">
          Checkout &amp; Pickup Coordination
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Student Details, Drop Window & Pickup Mode */}
        <div className="space-y-5 lg:col-span-7">
          {/* Student Details */}
          <div className="cd-card rounded-[24px] p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[#182B26]">
              1. Student Identity (BIT Mesra, Deoghar)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[#182B26]/75">
                Full Name
                <input
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#182B26]/15 bg-[#FAF9F5] px-3.5 py-2.5 text-sm font-medium text-[#182B26]"
                />
              </label>
              <label className="block text-xs font-semibold text-[#182B26]/75">
                BIT Roll Number
                <input
                  required
                  value={studentRollNo}
                  onChange={(e) => setStudentRollNo(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#182B26]/15 bg-[#FAF9F5] px-3.5 py-2.5 font-numeric text-sm font-medium text-[#182B26]"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[#182B26]/75">
                Hostel / Block
                <select
                  value={hostelName}
                  onChange={(e) => setHostelName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#182B26]/15 bg-[#FAF9F5] px-3.5 py-2.5 text-sm font-medium text-[#182B26]"
                >
                  {CAMPUS_CONTEXT.hostels.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-semibold text-[#182B26]/75">
                Drop Window
                <select
                  value={activeSlot?.id ?? ""}
                  onChange={(e) => selectDropSlot(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#182B26]/15 bg-[#FAF9F5] px-3.5 py-2.5 text-sm font-medium text-[#182B26]"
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

          {/* Pickup Coordination Mode */}
          <div className="cd-card rounded-[24px] p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[#182B26]">
              2. Main Gate Pickup Mode (650m from Hostels)
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPickupMode("SELF")}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition cursor-pointer ${
                  pickupMode === "SELF"
                    ? "border-[#103E36] bg-[#103E36] text-[#FAF9F5]"
                    : "border-[#182B26]/12 bg-[#FAF9F5] text-[#182B26]"
                }`}
              >
                <div className="flex items-center gap-2 font-display text-sm font-bold">
                  <UserCheck className="h-4 w-4 text-[#C5F17D]" />
                  Self Pickup + WalkSync
                </div>
                <p
                  className={`mt-1 text-xs ${
                    pickupMode === "SELF"
                      ? "text-[#FAF9F5]/80"
                      : "text-[#182B26]/65"
                  }`}
                >
                  Walk 650m timed to rider arrival so you never wait at the gate.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPickupMode("BUDDY")}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition cursor-pointer ${
                  pickupMode === "BUDDY"
                    ? "border-[#103E36] bg-[#103E36] text-[#FAF9F5]"
                    : "border-[#182B26]/12 bg-[#FAF9F5] text-[#182B26]"
                }`}
              >
                <div className="flex items-center gap-2 font-display text-sm font-bold">
                  <Users className="h-4 w-4 text-[#FF632C]" />
                  Authorize Buddy Pickup
                </div>
                <p
                  className={`mt-1 text-xs ${
                    pickupMode === "BUDDY"
                      ? "text-[#FAF9F5]/80"
                      : "text-[#182B26]/65"
                  }`}
                >
                  Generate a single-use QR pass for a trusted hostel mate.
                </p>
              </button>
            </div>

            {pickupMode === "SELF" ? (
              <div className="rounded-2xl bg-[#FAF9F5] p-4">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Your 650m walking pace</span>
                  <span className="font-numeric font-extrabold text-[#103E36]">
                    {walkingMins} mins
                  </span>
                </div>
                <input
                  type="range"
                  min={CAMPUS_CONTEXT.minWalkingMins}
                  max={CAMPUS_CONTEXT.maxWalkingMins}
                  value={walkingMins}
                  onChange={(e) => setWalkingMins(Number(e.target.value))}
                  className="mt-2 w-full accent-[#FF632C]"
                />
              </div>
            ) : (
              <div className="grid gap-3 rounded-2xl bg-[#FAF9F5] p-4 sm:grid-cols-3">
                <label className="block text-xs font-semibold text-[#182B26]/75">
                  Buddy Name
                  <input
                    required
                    value={buddyName}
                    onChange={(e) => setBuddyName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#182B26]/15 bg-white px-3 py-2 text-xs font-medium"
                  />
                </label>
                <label className="block text-xs font-semibold text-[#182B26]/75">
                  Buddy Roll No.
                  <input
                    required
                    value={buddyRollNo}
                    onChange={(e) => setBuddyRollNo(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#182B26]/15 bg-white px-3 py-2 font-numeric text-xs font-medium"
                  />
                </label>
                <label className="block text-xs font-semibold text-[#182B26]/75">
                  Buddy Hostel
                  <select
                    value={buddyHostel}
                    onChange={(e) => setBuddyHostel(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#182B26]/15 bg-white px-3 py-2 text-xs font-medium"
                  >
                    {CAMPUS_CONTEXT.hostels.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Right: Transparent Pricing & Simulated Payment */}
        <div className="lg:col-span-5">
          <div className="cd-card sticky top-24 rounded-[26px] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg font-extrabold text-[#182B26]">
              Transparent Pricing Breakdown
            </h2>

            <div className="space-y-2 border-b border-[#182B26]/10 pb-3 text-xs">
              {cartDetails.map(({ entry, item }) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span className="text-[#182B26]/85">
                    {entry.quantity}x {item.name}
                  </span>
                  <span className="font-numeric shrink-0 font-bold text-[#182B26]">
                    ₹{item.dropPrice * entry.quantity}{" "}
                    <span className="font-normal text-[#182B26]/40 line-through">
                      ₹{item.regularPrice * entry.quantity}
                    </span>
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs text-[#182B26]/80">
              <div className="flex justify-between">
                <span>Menu Bundle Discount (Est.)</span>
                <span className="font-numeric font-bold text-[#103E36]">
                  -₹{pricing.menuSavings}
                </span>
              </div>
              <div className="flex justify-between">
                <span>
                  Pooled Delivery ({(activeSlot?.participantCount ?? 18) + 1}{" "}
                  students)
                </span>
                <span className="font-numeric font-bold text-[#103E36]">
                  ₹{pricing.pooledDelivery}{" "}
                  <span className="font-normal text-[#182B26]/40 line-through">
                    ₹{pricing.regularDelivery}
                  </span>
                </span>
              </div>
              <div className="flex justify-between">
                <span>Batch Packaging Fee</span>
                <span className="font-numeric font-semibold">
                  ₹{pricing.packagingFee}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-[#C5F17D]/55 px-4 py-3 text-[#103E36]">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                <Sparkles className="h-4 w-4" />
                Total Estimated Savings
              </span>
              <span className="font-numeric text-base font-extrabold">
                ₹{pricing.totalSavings} ({pricing.savingsPercent}%)
              </span>
            </div>

            <div className="flex items-baseline justify-between border-t border-[#182B26]/10 pt-3">
              <span className="font-display text-sm font-bold text-[#182B26]">
                Final Payable
              </span>
              <div className="text-right font-numeric">
                <span className="text-2xl font-extrabold text-[#182B26]">
                  ₹{pricing.finalPayable}
                </span>
                <span className="ml-2 text-xs text-[#182B26]/45 line-through">
                  ₹{pricing.regularGrandTotal}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-[#FAF9F5] p-3 text-[11px] text-[#182B26]/70">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#103E36]" />
              <span>
                <strong>Simulated Payment Mode:</strong> Confirming places a
                local sandbox order in SQLite. No real money or live Swiggy
                order is triggered.
              </span>
            </div>

            <button
              type="submit"
              disabled={isMutating}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FF632C] px-6 py-3.5 text-sm font-bold text-[#FAF9F5] shadow-md transition hover:bg-[#e85521] disabled:opacity-50 cursor-pointer"
            >
              {isMutating
                ? "Locking Drop Order..."
                : `Confirm Simulated Payment • ₹${pricing.finalPayable}`}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
