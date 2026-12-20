"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Home,
  UtensilsCrossed,
  Footprints,
  Radar,
  PiggyBank,
  QrCode,
  ShoppingBag,
  Sparkles,
  MapPin,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { JudgeDemoBar } from "@/components/demo/JudgeDemoBar";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: UtensilsCrossed },
  { href: "/walksync", label: "WalkSync", icon: Footprints },
  { href: "/track", label: "Track", icon: Radar },
  { href: "/buddy", label: "Buddy", icon: QrCode },
  { href: "/savings", label: "Savings", icon: PiggyBank },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    initialized,
    fetchCampusState,
    cart,
    setCartOpen,
    demoPanelOpen,
    setDemoPanelOpen,
    toast,
    clearToast,
  } = useCampusStore();

  useEffect(() => {
    if (!initialized) {
      fetchCampusState();
    }
  }, [initialized, fetchCampusState]);

  const totalItems = cart.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F5] text-[#182B26]">
      {/* Top Editorial Navigation Header */}
      <header className="sticky top-0 z-30 border-b border-[#182B26]/8 bg-[#FAF9F5]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FF632C] text-[#FAF9F5] shadow-sm">
              <span className="font-display text-lg font-extrabold">C</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-extrabold tracking-tight text-[#182B26]">
                  CampusDrop
                </span>
                <span className="hidden rounded-full bg-[#C5F17D] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#103E36] sm:inline-flex">
                  Simulated
                </span>
              </div>
              <p className="flex items-center gap-1 text-[11px] font-medium text-[#182B26]/65">
                <MapPin className="h-3 w-3 text-[#FF632C]" />
                BIT Mesra, Deoghar Campus
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Pills */}
          <nav className="hidden items-center gap-1 rounded-full bg-[#F2EFE6] p-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#103E36] text-[#FAF9F5] shadow-xs"
                      : "text-[#182B26]/75 hover:text-[#182B26]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDemoPanelOpen(!demoPanelOpen)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition cursor-pointer ${
                demoPanelOpen
                  ? "bg-[#103E36] text-[#C5F17D]"
                  : "border border-[#103E36]/20 bg-white text-[#103E36] hover:bg-[#F2EFE6]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FF632C]" />
              <span className="hidden sm:inline">Demo Mode</span>
              <span className="sm:hidden">Demo</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open drop basket"
              className="relative inline-flex items-center gap-2 rounded-full bg-[#FF632C] px-3.5 py-2 text-xs font-bold text-[#FAF9F5] shadow-sm transition hover:bg-[#e85521] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Basket</span>
              {totalItems > 0 && (
                <span className="font-numeric flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#103E36] px-1 text-[11px] font-extrabold text-[#C5F17D]">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Live Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            onClick={clearToast}
            className="fixed left-4 right-4 top-20 z-50 mx-auto max-w-md cursor-pointer"
          >
            <div
              className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-semibold shadow-lg ${
                toast.tone === "alert"
                  ? "bg-[#FF632C] text-[#FAF9F5]"
                  : toast.tone === "success"
                  ? "bg-[#103E36] text-[#C5F17D]"
                  : "bg-[#182B26] text-[#FAF9F5]"
              }`}
            >
              <span>{toast.message}</span>
              <span className="text-[10px] opacity-75">Dismiss</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-5 sm:px-6 lg:pb-12">
        {children}
      </main>

      {/* Mobile-First Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#182B26]/10 bg-[#FAF9F5]/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-6 gap-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-semibold transition ${
                  active
                    ? "bg-[#103E36] text-[#C5F17D]"
                    : "text-[#182B26]/65 hover:text-[#182B26]"
                }`}
              >
                <Icon className="mb-0.5 h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <CartDrawer />
      <JudgeDemoBar />
    </div>
  );
}
