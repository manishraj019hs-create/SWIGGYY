"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  QrCode,
  ShieldCheck,
  CheckCircle2,
  UserPlus,
  Lock,
  ScanLine,
  XCircle,
  Clock,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { CAMPUS_CONTEXT } from "@/lib/domain/campus-math";

export function BuddyPickupPass() {
  const {
    activeOrder,
    authorizeBuddyPass,
    revokeBuddyPass,
    redeemBuddyPass,
    isMutating,
  } = useCampusStore();

  const existingPass = activeOrder?.buddyPass ?? null;

  const [buddyName, setBuddyName] = useState(
    existingPass?.buddyName ?? "Rohan Verma"
  );
  const [buddyRollNo, setBuddyRollNo] = useState(
    existingPass?.buddyRollNo ?? "BTECH/60019/23"
  );
  const [buddyHostel, setBuddyHostel] = useState<string>(
    existingPass?.buddyHostel ?? CAMPUS_CONTEXT.hostels[0]
  );
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  async function handleAuthorize(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrder) return;
    await authorizeBuddyPass({
      orderId: activeOrder.id,
      buddyName,
      buddyRollNo,
      buddyHostel,
    });
  }

  const expiresRemainingSecs = existingPass
    ? Math.max(
        0,
        Math.floor((new Date(existingPass.expiresAt).getTime() - nowMs) / 1000)
      )
    : 0;
  const expH = Math.floor(expiresRemainingSecs / 3600);
  const expM = Math.floor((expiresRemainingSecs % 3600) / 60);

  if (!activeOrder) {
    return (
      <div className="cd-card rounded-[28px] p-8 text-center">
        <p className="font-poster text-2xl text-[#231937]">
          NO ACTIVE ORDER FOUND
        </p>
        <p className="mt-1 text-xs text-[#20172E]/65">
          Place a simulated order or reset Demo Studio to generate a Buddy Pickup ticket.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Buddy Authorization Form */}
      <form
        onSubmit={handleAuthorize}
        className="cd-card rounded-[30px] p-6 sm:p-7 lg:col-span-6 space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E9DDF8] text-[#231937]">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-support text-base font-extrabold text-[#231937]">
              Select &amp; Authorize Trusted Friend
            </h2>
            <p className="text-xs text-[#20172E]/65">
              Order{" "}
              <strong className="font-numeric text-[#FF5937]">
                {activeOrder.orderCode}
              </strong>{" "}
              • BIT Main Gate Pickup
            </p>
          </div>
        </div>

        {/* Quick Buddy Presets */}
        <div className="flex flex-wrap gap-2">
          {[
            { name: "Rohan Verma", roll: "BTECH/60019/23" },
            { name: "Ananya Singh", roll: "BTECH/60031/23" },
            { name: "Kabir Das", roll: "BTECH/60008/22" },
          ].map((preset) => (
            <button
              key={preset.roll}
              type="button"
              onClick={() => {
                setBuddyName(preset.name);
                setBuddyRollNo(preset.roll);
              }}
              className="min-h-[36px] rounded-full border border-[#231937]/15 bg-[#FFF5DE] px-3 py-1 text-[11px] font-bold text-[#231937] hover:bg-[#FFCD40] cursor-pointer"
            >
              {preset.name}
            </button>
          ))}
        </div>

        <label className="block text-xs font-bold text-[#231937]">
          Collector Full Name
          <input
            required
            value={buddyName}
            onChange={(e) => setBuddyName(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-[#231937]/15 bg-[#FFF5DE]/60 px-3.5 py-2 text-sm font-medium text-[#231937]"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-bold text-[#231937]">
            BIT Roll Number
            <input
              required
              value={buddyRollNo}
              onChange={(e) => setBuddyRollNo(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#231937]/15 bg-[#FFF5DE]/60 px-3.5 py-2 font-numeric text-sm font-medium text-[#231937]"
            />
          </label>

          <label className="block text-xs font-bold text-[#231937]">
            Hostel
            <select
              value={buddyHostel}
              onChange={(e) => setBuddyHostel(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#231937]/15 bg-[#FFF5DE]/60 px-3.5 py-2 text-sm font-medium text-[#231937]"
            >
              {CAMPUS_CONTEXT.hostels.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="rounded-2xl bg-[#FFF5DE] p-3.5 text-xs text-[#20172E]/80 space-y-1">
          <p className="inline-flex items-center gap-1.5 font-extrabold text-[#231937]">
            <ShieldCheck className="h-4 w-4 text-[#FF5937]" />
            Simulated Verification Notice
          </p>
          <p>
            Issues a single-use temporary QR token bound to this order. Can be revoked anytime before Main Gate scan.
          </p>
        </div>

        <button
          type="submit"
          disabled={isMutating}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#231937] px-5 py-3 text-sm font-bold text-[#FFCD40] shadow-md transition hover:opacity-95 disabled:opacity-50 cursor-pointer"
        >
          <QrCode className="h-4 w-4" />
          {existingPass
            ? "Confirm & Refresh Pickup QR"
            : "Confirm Authorisation & Generate QR"}
        </button>
      </form>

      {/* Right: Perforated Digital Ticket Pass */}
      <div className="lg:col-span-6">
        {existingPass ? (
          <motion.div
            key={existingPass.token + existingPass.status}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-[30px] border border-[#231937]/15 bg-white shadow-2xl"
          >
            {/* Ticket Header */}
            <div className="flex items-center justify-between bg-[#231937] px-6 py-4 text-white">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#FFCD40]">
                  Simulated Pickup Pass
                </span>
                <p className="font-poster text-2xl tracking-wide">
                  {existingPass.token}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 font-numeric text-xs font-extrabold ${
                  existingPass.status === "REDEEMED"
                    ? "bg-[#FF5937] text-white"
                    : "bg-[#BDEB87] text-[#231937]"
                }`}
              >
                {existingPass.status === "REDEEMED"
                  ? "COLLECTED • LOCKED"
                  : "ACTIVE • SINGLE USE"}
              </span>
            </div>

            {/* Perforated divider */}
            <div className="relative flex items-center justify-between bg-[#FFF5DE] px-6 py-2 text-[11px] font-bold text-[#231937]">
              <span>Order {activeOrder.orderCode}</span>
              <span className="inline-flex items-center gap-1 font-numeric">
                <Clock className="h-3.5 w-3.5 text-[#FF5937]" />
                {existingPass.status === "REDEEMED"
                  ? "Redeemed"
                  : `Expires in ${expH}h ${expM}m`}
              </span>
            </div>

            <div className="space-y-4 p-6 text-center">
              {/* Animated QR Reveal */}
              <motion.div
                initial={{ scale: 0.88, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35 }}
                className="relative mx-auto inline-flex items-center justify-center rounded-3xl border-2 border-dashed border-[#231937]/20 bg-[#FFF5DE] p-4"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={existingPass.qrDataUrl}
                  alt={`QR pass ${existingPass.token}`}
                  className={`h-48 w-48 rounded-xl ${
                    existingPass.status === "REDEEMED"
                      ? "opacity-25 grayscale"
                      : ""
                  }`}
                />
                {existingPass.status === "REDEEMED" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#BDEB87] text-[#231937] shadow-lg">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <span className="mt-2 rounded-full bg-[#231937] px-3 py-1 text-xs font-extrabold text-[#FFCD40]">
                      Simulated Collection Verified
                    </span>
                  </div>
                )}
              </motion.div>

              {/* Ticket Metadata */}
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FFF5DE]/70 p-4 text-left text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#20172E]/55">
                    Collector
                  </span>
                  <p className="font-bold text-[#231937]">
                    {existingPass.buddyName}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#20172E]/55">
                    Location
                  </span>
                  <p className="font-bold text-[#231937]">BIT Main Gate</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#20172E]/55">
                    Roll No.
                  </span>
                  <p className="font-numeric font-bold text-[#231937]">
                    {existingPass.buddyRollNo}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#20172E]/55">
                    Status
                  </span>
                  <p className="font-bold text-[#FF5937]">
                    {existingPass.status}
                  </p>
                </div>
              </div>

              {/* Actions */}
              {existingPass.status === "ACTIVE" ? (
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => redeemBuddyPass(existingPass.token)}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#FF5937] px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#e84b2b] cursor-pointer"
                  >
                    <ScanLine className="h-4 w-4" />
                    Simulate Successful Collection
                  </button>
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => revokeBuddyPass(existingPass.id)}
                    className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-[#231937]/20 px-4 py-2 text-xs font-bold text-[#231937]/75 hover:bg-[#FFF5DE] cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5 text-[#FF5937]" />
                    Revoke Authorisation
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => redeemBuddyPass(existingPass.token)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#E9DDF8] px-5 py-2.5 text-xs font-bold text-[#231937] cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5 text-[#FF5937]" />
                  Test Re-Scan (Verify Single-Use Lock)
                </button>
              )}
            </div>

            <div className="cd-ticket-edge h-3 w-full" />
          </motion.div>
        ) : (
          <div className="cd-card flex h-full flex-col items-center justify-center rounded-[30px] p-8 text-center">
            <QrCode className="h-12 w-12 text-[#231937]/30" />
            <p className="mt-3 font-poster text-2xl text-[#231937]">
              NO ACTIVE PICKUP PASS
            </p>
            <p className="mt-1 max-w-xs text-xs text-[#20172E]/65">
              Authorise a friend on the left to issue a perforated digital QR pass for BIT Main Gate.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
