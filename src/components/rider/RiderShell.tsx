"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  QrCode,
  History,
  Sparkles,
  ArrowLeftRight,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";

const RIDER_TABS = [
  { href: "/rider", label: "Dashboard", icon: LayoutDashboard },
  { href: "/rider/manifest", label: "Manifest", icon: ClipboardList },
  { href: "/rider/scan", label: "Scan QR", icon: QrCode },
  { href: "/rider/history", label: "History", icon: History },
];

export function RiderShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { setDemoPanelOpen } = useCampusStore();

  return (
    <div className="min-h-screen bg-[#FFF5DE] text-[#20172E] pb-24 lg:pb-10">
      {/* Deep Aubergine Rider Top Bar */}
      <header className="sticky top-0 z-30 bg-[#231937] px-4 py-3 text-white shadow-md sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FF5937] font-poster text-xl text-white">
              R
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-poster text-lg tracking-wide text-white">
                  CAMPUSDROP RIDER
                </span>
                <span className="rounded-full bg-[#FFCD40] px-2 py-0.5 text-[10px] font-extrabold text-[#231937]">
                  Demo Role
                </span>
              </div>
              <p className="text-[11px] text-[#E9DDF8]/75">
                BIT Mesra, Deoghar • Main Gate Consolidated Fleet
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <nav className="hidden items-center gap-1 rounded-full bg-white/10 p-1 lg:flex">
              {RIDER_TABS.map((tab) => {
                const active = pathname === tab.href;
                const Icon = tab.icon;
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                      active
                        ? "bg-[#FF5937] text-white"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </Link>
                );
              })}
            </nav>

            <button
              type="button"
              aria-label="Open Demo Mode Controls"
              onClick={() => setDemoPanelOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-[#FFCD40] hover:bg-white/20 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Demo Mode</span>
            </button>

            <Link
              href="/"
              aria-label="Switch to Student Experience"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Student</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">{children}</div>

      {/* Mobile & Tablet Bottom Rider Nav */}
      <nav
        aria-label="Rider mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/10 bg-[#231937] px-2 py-1.5 text-white lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {RIDER_TABS.map((tab) => {
            const active = pathname === tab.href;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex min-h-[48px] flex-col items-center justify-center rounded-2xl py-1 text-[11px] font-bold ${
                  active
                    ? "bg-[#FF5937] text-white"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <Icon className="mb-0.5 h-4 w-4" />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
