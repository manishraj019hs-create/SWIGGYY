"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Layers,
  BarChart3,
  Store,
  Sparkles,
  ArrowLeftRight,
} from "lucide-react";
import { useCampusStore } from "@/store/useCampusStore";

const OPS_NAV = [
  { href: "/operations", label: "Overview", icon: Activity },
  { href: "/operations/drops", label: "Campus Drops", icon: Layers },
  { href: "/operations/analytics", label: "Analytics & Economics", icon: BarChart3 },
  { href: "/operations/restaurants", label: "Restaurants", icon: Store },
];

export function OperationsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { setDemoPanelOpen } = useCampusStore();

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF5DE] text-[#20172E] lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-[#231937] p-5 text-white lg:flex">
        <div className="space-y-6">
          <div>
            <span className="inline-block rounded-full bg-[#FFCD40] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#231937]">
              Demo Role • Operations
            </span>
            <h2 className="mt-2 font-poster text-2xl tracking-wide text-white">
              CAMPUSDROP OPS
            </h2>
            <p className="text-[11px] text-[#E9DDF8]/70">
              BIT Mesra, Deoghar Control Tower
            </p>
          </div>

          <nav aria-label="Operations sidebar" className="space-y-1.5">
            {OPS_NAV.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 text-xs font-bold transition ${
                    active
                      ? "bg-[#FF5937] text-white shadow-md"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => setDemoPanelOpen(true)}
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl bg-[#FFCD40] px-3 py-2 text-xs font-extrabold text-[#231937] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF5937]" />
            Open Judge Demo
          </button>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              className="flex items-center justify-center gap-1 rounded-xl bg-white/10 py-2 text-[11px] font-semibold hover:bg-white/20"
            >
              <ArrowLeftRight className="h-3 w-3" />
              Student
            </Link>
            <Link
              href="/rider"
              className="flex items-center justify-center gap-1 rounded-xl bg-white/10 py-2 text-[11px] font-semibold hover:bg-white/20"
            >
              <ArrowLeftRight className="h-3 w-3" />
              Rider
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar for Operations */}
      <header className="sticky top-0 z-30 bg-[#231937] px-4 py-3 text-white lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-poster text-lg text-[#FFCD40]">
              CAMPUSDROP OPS
            </span>
            <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold">
              Demo Role
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDemoPanelOpen(true)}
              className="rounded-full bg-[#FFCD40] px-3 py-1.5 text-xs font-extrabold text-[#231937] cursor-pointer"
            >
              Demo
            </button>
            <Link
              href="/"
              className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold"
            >
              Student
            </Link>
          </div>
        </div>
        <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
          {OPS_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                  active ? "bg-[#FF5937] text-white" : "bg-white/10 text-white/80"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </header>

      <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
    </div>
  );
}
