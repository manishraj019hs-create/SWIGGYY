"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  MapPin,
  ShoppingBag,
  User,
  Sparkles,
  ChevronDown,
  X,
  Footprints,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { CAMPUS_CONTEXT } from "@/lib/domain/campus-math";

const DESKTOP_LINKS = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Explore" },
  { href: "/#live-drop", label: "Campus Drops" },
  { href: "/track", label: "My Orders" },
  { href: "/savings", label: "Savings" },
];

export function CampusNavbar() {
  const pathname = usePathname();
  const {
    cart,
    setCartOpen,
    selectedHostel,
    setSelectedHostel,
    demoPanelOpen,
    setDemoPanelOpen,
    activeOrder,
  } = useCampusStore();

  const [scrolled, setScrolled] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const totalItems = cart.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <>
      <header className="sticky top-0 z-40 w-full px-3 pt-2.5 sm:px-6">
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full transition-colors duration-200 ${
            scrolled
              ? "border border-[#231937]/12 bg-[#FFFFFF]/98 px-4 py-2.5 shadow-[0_14px_30px_-16px_rgba(35,25,55,0.28)]"
              : "bg-transparent px-1 py-2"
          }`}
        >
          {/* Left: Original Logo + Campus Location Selector */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/"
              className="group flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#FF5937]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FF5937] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3c4.2 0 7 3.1 7 6.8 0 4.8-7 11.2-7 11.2S5 14.6 5 9.8C5 6.1 7.8 3 12 3Z" />
                  <circle cx="12" cy="9.5" r="2.5" fill="#FFCD40" stroke="none" />
                </svg>
              </div>
              <div className="leading-none">
                <span className="font-poster text-xl tracking-wide text-[#231937]">
                  CAMPUSDROP
                </span>
                <span className="block text-[10px] font-bold tracking-wider text-[#FF5937]">
                  BIT MESRA • DEOGHAR
                </span>
              </div>
            </Link>

            {/* Campus Location Selector */}
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => {
                  setLocationOpen(!locationOpen);
                  setProfileOpen(false);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#231937]/12 bg-white/85 px-3 py-1.5 text-xs font-semibold text-[#231937] transition hover:bg-white cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5 text-[#FF5937]" />
                <span className="max-w-[130px] truncate">{selectedHostel}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </button>

              <AnimatePresence>
                {locationOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 mt-2 w-64 rounded-2xl border border-[#231937]/12 bg-white p-2 shadow-xl"
                  >
                    <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#20172E]/55">
                      BIT Deoghar Hostel Pickup Origin
                    </p>
                    {CAMPUS_CONTEXT.hostels.map((hostel) => (
                      <button
                        key={hostel}
                        type="button"
                        onClick={() => {
                          setSelectedHostel(hostel);
                          setLocationOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                          selectedHostel === hostel
                            ? "bg-[#231937] text-[#FFCD40]"
                            : "text-[#20172E] hover:bg-[#FFF5DE]"
                        }`}
                      >
                        <span>{hostel}</span>
                        <span className="font-numeric text-[10px] opacity-75">
                          650m
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Center: Floating Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full border border-[#231937]/10 bg-[#231937] p-1 text-white lg:flex"
          >
            {DESKTOP_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : !link.href.includes("#") && pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative rounded-full px-3.5 py-2 text-xs font-semibold transition-colors"
                >
                  {isActive && (
                    <motion.span
                      layoutId="campus-nav-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#FF5937]"
                    />
                  )}
                  <span className="relative z-10 text-white">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Demo Mode + Cart + Profile */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDemoPanelOpen(!demoPanelOpen)}
              className={`hidden min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition sm:inline-flex cursor-pointer ${
                demoPanelOpen
                  ? "bg-[#231937] text-[#FFCD40]"
                  : "border border-[#231937]/15 bg-white text-[#231937] hover:bg-[#E9DDF8]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FF5937]" />
              Demo Studio
            </button>

            {/* Tactile Cart Button */}
            <motion.button
              type="button"
              aria-label="Open CampusDrop cart"
              onClick={() => setCartOpen(true)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.14 }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#FF5937] px-4 py-2 text-xs font-bold text-white shadow-md transition-colors hover:bg-[#e84b2b] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <AnimatePresence mode="popLayout">
                {totalItems > 0 && (
                  <motion.span
                    key={totalItems}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    className="font-numeric flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FFCD40] px-1.5 text-[11px] font-extrabold text-[#231937]"
                  >
                    {totalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Profile Popover */}
            <div className="relative">
              <button
                type="button"
                aria-label="Student profile and campus passes"
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setLocationOpen(false);
                }}
                className="flex h-[42px] w-[42px] items-center justify-center rounded-full border border-[#231937]/15 bg-white text-[#231937] transition hover:bg-[#E9DDF8] cursor-pointer"
              >
                <User className="h-4 w-4" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-2 w-72 rounded-3xl border border-[#231937]/12 bg-white p-4 shadow-2xl"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="rounded-full bg-[#BDEB87] px-2 py-0.5 text-[10px] font-extrabold text-[#231937]">
                          Simulated Student Profile
                        </span>
                        <h3 className="mt-1.5 font-support text-sm font-bold text-[#231937]">
                          {activeOrder?.studentName ?? "Aarav Sharma"}
                        </h3>
                        <p className="font-numeric text-xs text-[#20172E]/65">
                          {activeOrder?.studentRollNo ?? "BTECH/60042/23"} •{" "}
                          {selectedHostel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setProfileOpen(false)}
                        className="rounded-full p-1 text-[#20172E]/55 hover:bg-[#FFF5DE] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 space-y-1.5 border-t border-[#231937]/10 pt-3">
                      <Link
                        href="/walksync"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#231937] hover:bg-[#FFF5DE]"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Footprints className="h-3.5 w-3.5 text-[#FF5937]" />
                          WalkSync (650m Gate)
                        </span>
                        <span className="text-[10px] text-[#20172E]/55">Open</span>
                      </Link>
                      <Link
                        href="/buddy"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#231937] hover:bg-[#FFF5DE]"
                      >
                        <span className="inline-flex items-center gap-2">
                          <QrCode className="h-3.5 w-3.5 text-[#231937]" />
                          Buddy Pickup QR Pass
                        </span>
                        <span className="text-[10px] text-[#20172E]/55">Open</span>
                      </Link>
                      <Link
                        href="/savings"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#231937] hover:bg-[#FFF5DE]"
                      >
                        <span className="inline-flex items-center gap-2">
                          <ShieldCheck className="h-3.5 w-3.5 text-[#231937]" />
                          Campus Savings Ledger
                        </span>
                        <span className="text-[10px] text-[#20172E]/55">Open</span>
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
