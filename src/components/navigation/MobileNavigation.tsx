"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Home,
  Compass,
  Footprints,
  Radar,
  Menu,
  X,
  PiggyBank,
  QrCode,
  Sparkles,
  MapPin,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { CAMPUS_CONTEXT } from "@/lib/domain/campus-math";

const PRIMARY_MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Explore", icon: Compass },
  { href: "/walksync", label: "WalkSync", icon: Footprints },
  { href: "/track", label: "Orders", icon: Radar },
];

export function MobileNavigation() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const {
    selectedHostel,
    setSelectedHostel,
    setDemoPanelOpen,
  } = useCampusStore();

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#231937]/10 bg-white/98 px-2 py-1.5 lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {PRIMARY_MOBILE_TABS.map((tab) => {
            const active = pathname === tab.href;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex min-h-[46px] flex-col items-center justify-center rounded-2xl py-1 text-[10px] font-bold transition ${
                  active
                    ? "bg-[#231937] text-[#FFCD40]"
                    : "text-[#20172E]/65 hover:text-[#231937]"
                }`}
              >
                <Icon className="mb-0.5 h-4 w-4" />
                <span>{tab.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="flex min-h-[46px] flex-col items-center justify-center rounded-2xl py-1 text-[10px] font-bold text-[#20172E]/75 hover:text-[#231937] cursor-pointer"
          >
            <Menu className="mb-0.5 h-4 w-4" />
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-50 bg-[#231937]/50 backdrop-blur-[2px] lg:hidden"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed bottom-0 left-0 right-0 z-50 rounded-t-[28px] bg-[#FFF5DE] p-5 shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-poster text-xl text-[#231937]">
                    CAMPUSDROP MENU
                  </span>
                  <p className="text-xs text-[#20172E]/65">
                    BIT Mesra, Deoghar Campus
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close mobile menu"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#231937] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Link
                  href="/buddy"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[54px] items-center gap-2.5 rounded-2xl bg-white p-3.5 text-xs font-bold text-[#231937]"
                >
                  <QrCode className="h-4 w-4 text-[#FF5937]" />
                  Buddy QR Pass
                </Link>
                <Link
                  href="/savings"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[54px] items-center gap-2.5 rounded-2xl bg-white p-3.5 text-xs font-bold text-[#231937]"
                >
                  <PiggyBank className="h-4 w-4 text-[#231937]" />
                  Savings Ledger
                </Link>
                <Link
                  href="/checkout"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[54px] items-center gap-2.5 rounded-2xl bg-white p-3.5 text-xs font-bold text-[#231937]"
                >
                  <MapPin className="h-4 w-4 text-[#FF5937]" />
                  Checkout
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setDemoPanelOpen(true);
                  }}
                  className="flex min-h-[54px] items-center gap-2.5 rounded-2xl bg-[#231937] p-3.5 text-xs font-bold text-[#FFCD40] cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  Demo Studio
                </button>
              </div>

              <div className="mt-4 rounded-2xl bg-white p-3.5">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#20172E]/55">
                  Select Campus Hostel
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {CAMPUS_CONTEXT.hostels.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setSelectedHostel(h)}
                      className={`min-h-[40px] rounded-xl px-2.5 py-1.5 text-left text-xs font-semibold cursor-pointer ${
                        selectedHostel === h
                          ? "bg-[#FF5937] text-white"
                          : "bg-[#FFF5DE] text-[#231937]"
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
