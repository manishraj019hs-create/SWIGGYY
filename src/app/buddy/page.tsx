"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  QrCode,
  ShieldCheck,
  CheckCircle2,
  UserPlus,
  Lock,
  ScanLine,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { CAMPUS_CONTEXT } from "@/lib/domain/campus-math";

export default function BuddyPickupPage() {
  const {
    activeOrder,
    authorizeBuddyPass,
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

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C5F17D]/65 px-3 py-1 text-[11px] font-bold text-[#103E36]">
          Single-Use Token • BIT Main Gate Handoff
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#182B26] sm:text-3xl">
          Buddy Pickup Pass
        </h1>
        <p className="mt-1 text-sm text-[#182B26]/70">
          Authorize a trusted BIT Deoghar hostel mate to collect your consolidated meal at the Main Gate.
        </p>
      </div>

      {!activeOrder ? (
        <div className="cd-card rounded-[24px] p-8 text-center">
          <p className="font-display text-lg font-bold">
            No active order found
          </p>
          <p className="mt-1 text-xs text-[#182B26]/65">
            Place a simulated order or reset Demo Mode to generate a Buddy Pickup pass.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Authorize Trusted Student Form */}
          <form
            onSubmit={handleAuthorize}
            className="cd-card rounded-[26px] p-5 sm:p-6 lg:col-span-6 space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F2EFE6] text-[#103E36]">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#182B26]">
                  Authorize Trusted Student
                </h2>
                <p className="text-xs text-[#182B26]/65">
                  Linked to order{" "}
                  <strong className="font-numeric text-[#103E36]">
                    {activeOrder.orderCode}
                  </strong>
                </p>
              </div>
            </div>

            <label className="block text-xs font-semibold text-[#182B26]/75">
              Trusted Student Name
              <input
                required
                value={buddyName}
                onChange={(e) => setBuddyName(e.target.value)}
                placeholder="e.g. Rohan Verma"
                className="mt-1 w-full rounded-xl border border-[#182B26]/15 bg-[#FAF9F5] px-3.5 py-2.5 text-sm font-medium text-[#182B26]"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[#182B26]/75">
                BIT Roll Number
                <input
                  required
                  value={buddyRollNo}
                  onChange={(e) => setBuddyRollNo(e.target.value)}
                  placeholder="BTECH/60019/23"
                  className="mt-1 w-full rounded-xl border border-[#182B26]/15 bg-[#FAF9F5] px-3.5 py-2.5 font-numeric text-sm font-medium text-[#182B26]"
                />
              </label>

              <label className="block text-xs font-semibold text-[#182B26]/75">
                Buddy Hostel
                <select
                  value={buddyHostel}
                  onChange={(e) => setBuddyHostel(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#182B26]/15 bg-[#FAF9F5] px-3.5 py-2.5 text-sm font-medium text-[#182B26]"
                >
                  {CAMPUS_CONTEXT.hostels.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="rounded-2xl bg-[#FAF9F5] p-3.5 text-xs text-[#182B26]/75 space-y-1">
              <p className="inline-flex items-center gap-1.5 font-bold text-[#103E36]">
                <ShieldCheck className="h-4 w-4 text-[#FF632C]" />
                Single-Use Cryptographic Simulation
              </p>
              <p>
                Generating a new pass immediately issues a fresh temporary QR token valid only for one gate handoff.
              </p>
            </div>

            <button
              type="submit"
              disabled={isMutating}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#103E36] px-5 py-3 text-sm font-bold text-[#FAF9F5] shadow-sm transition hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              <QrCode className="h-4 w-4 text-[#C5F17D]" />
              {existingPass
                ? "Regenerate Temporary Pickup Pass"
                : "Generate Temporary Pickup Pass"}
            </button>
          </form>

          {/* Right: Live Temporary Pickup Pass & Single-Use Redemption Simulation */}
          <div className="lg:col-span-6">
            {existingPass ? (
              <motion.div
                key={existingPass.token + existingPass.status}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="cd-card overflow-hidden rounded-[28px]"
              >
                <div
                  className={`flex items-center justify-between px-6 py-4 text-[#FAF9F5] ${
                    existingPass.status === "REDEEMED"
                      ? "bg-[#182B26]"
                      : "bg-[#103E36]"
                  }`}
                >
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#C5F17D]">
                      BIT Deoghar Gate Pass
                    </p>
                    <p className="font-numeric text-base font-extrabold">
                      {existingPass.token}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                      existingPass.status === "REDEEMED"
                        ? "bg-[#FF632C] text-[#FAF9F5]"
                        : "bg-[#C5F17D] text-[#103E36]"
                    }`}
                  >
                    {existingPass.status === "REDEEMED"
                      ? "REDEEMED • LOCKED"
                      : "ACTIVE • SINGLE USE"}
                  </span>
                </div>

                <div className="p-6 text-center space-y-4">
                  <div className="relative mx-auto inline-flex items-center justify-center rounded-3xl border-2 border-dashed border-[#103E36]/20 bg-[#FAF9F5] p-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={existingPass.qrDataUrl}
                      alt={`Pickup pass QR for ${existingPass.token}`}
                      className={`h-48 w-48 rounded-xl ${
                        existingPass.status === "REDEEMED"
                          ? "opacity-25 grayscale"
                          : ""
                      }`}
                    />
                    {existingPass.status === "REDEEMED" && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#103E36] text-[#C5F17D] shadow-lg">
                          <CheckCircle2 className="h-7 w-7" />
                        </div>
                        <span className="mt-2 rounded-full bg-[#182B26] px-3 py-1 text-xs font-bold text-[#FAF9F5]">
                          Collected &amp; Locked
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl bg-[#FAF9F5] p-4 text-left text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[#182B26]/60">Authorized Buddy</span>
                      <span className="font-bold text-[#182B26]">
                        {existingPass.buddyName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#182B26]/60">Roll &amp; Hostel</span>
                      <span className="font-numeric font-semibold text-[#182B26]">
                        {existingPass.buddyRollNo} • {existingPass.buddyHostel}
                      </span>
                    </div>
                    {existingPass.redeemedAt && (
                      <div className="flex justify-between text-[#103E36] font-bold pt-1 border-t border-[#182B26]/10">
                        <span>Collection Confirmed</span>
                        <span className="font-numeric">
                          {new Date(existingPass.redeemedAt).toLocaleTimeString(
                            [],
                            { hour: "2-digit", minute: "2-digit" }
                          )}
                        </span>
                      </div>
                    )}
                  </div>

                  {existingPass.status === "ACTIVE" ? (
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => redeemBuddyPass(existingPass.token)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FF632C] px-5 py-3.5 text-sm font-bold text-[#FAF9F5] shadow-md transition hover:bg-[#e85521] cursor-pointer"
                    >
                      <ScanLine className="h-4 w-4" />
                      Simulate Gate QR Scan &amp; Redemption
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => redeemBuddyPass(existingPass.token)}
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-[#182B26]/15 bg-[#F2EFE6] px-5 py-3 text-xs font-bold text-[#182B26]/75 hover:bg-[#e8e3d5] cursor-pointer"
                    >
                      <Lock className="h-3.5 w-3.5 text-[#FF632C]" />
                      Test Re-Scan (Verify Single-Use Lock)
                    </button>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="cd-card flex h-full flex-col items-center justify-center rounded-[28px] p-8 text-center">
                <QrCode className="h-10 w-10 text-[#103E36]/40" />
                <p className="mt-3 font-display text-base font-bold">
                  No Buddy Pass Generated Yet
                </p>
                <p className="mt-1 max-w-xs text-xs text-[#182B26]/65">
                  Fill in your hostel friend&apos;s name and roll number on the left to generate a temporary single-use QR pass.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
