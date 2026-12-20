"use client";

import { BuddyPickupPass } from "@/components/buddy/BuddyPickupPass";
import { ShieldCheck } from "lucide-react";

export default function BuddyPickupPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12 space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#BDEB87] px-3 py-1 text-xs font-extrabold text-[#231937]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Single-Use Pass • BIT Main Gate Handoff
        </span>
        <h1 className="mt-2 font-poster text-[clamp(2.2rem,5vw,3.6rem)] leading-[0.95] text-[#231937]">
          BUDDY <span className="text-[#FF5937]">PICKUP PASS.</span>
        </h1>
        <p className="mt-1 text-sm text-[#20172E]/75">
          Authorize a trusted hostel mate to collect your drop at BIT Deoghar Main Gate with a single-use QR ticket.
        </p>
      </div>

      <BuddyPickupPass />
    </div>
  );
}
