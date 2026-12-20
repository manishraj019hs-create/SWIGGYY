"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useCampusStore } from "@/store/useCampusStore";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { PageTransition } from "@/components/motion/PageTransition";
import { CampusNavbar } from "@/components/navigation/CampusNavbar";
import { MobileNavigation } from "@/components/navigation/MobileNavigation";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { JudgeDemoBar } from "@/components/demo/JudgeDemoBar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { initialized, fetchCampusState, toast, clearToast } = useCampusStore();

  const isRiderOrOps =
    pathname.startsWith("/rider") || pathname.startsWith("/operations");

  useEffect(() => {
    if (!initialized) {
      fetchCampusState();
    }
  }, [initialized, fetchCampusState]);

  // Real-time SSE + Cross-Tab BroadcastChannel synchronisation
  useEffect(() => {
    let source: EventSource | null = null;
    try {
      source = new EventSource("/api/events");
      source.onmessage = (evt) => {
        try {
          const parsed = JSON.parse(evt.data) as { type?: string };
          if (parsed.type && parsed.type !== "CONNECTED") {
            fetchCampusState();
          }
        } catch {
          // ignore malformed heartbeat
        }
      };
    } catch {
      // ignore if EventSource unavailable
    }

    let channel: BroadcastChannel | null = null;
    if ("BroadcastChannel" in window) {
      try {
        channel = new BroadcastChannel("campusdrop-sync");
        channel.onmessage = () => {
          fetchCampusState();
        };
      } catch {
        // ignore
      }
    }

    return () => {
      source?.close();
      channel?.close();
    };
  }, [fetchCampusState]);

  return (
    <SmoothScrollProvider>
      <div className="flex min-h-screen flex-col bg-[#FFF5DE] text-[#20172E]">
        {!isRiderOrOps && <CampusNavbar />}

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
                className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-bold shadow-xl ${
                  toast.tone === "alert"
                    ? "bg-[#FF5937] text-white"
                    : toast.tone === "success"
                    ? "bg-[#231937] text-[#BDEB87]"
                    : "bg-[#231937] text-[#FFCD40]"
                }`}
              >
                <span>{toast.message}</span>
                <span className="text-[10px] opacity-75">Dismiss</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className={`w-full flex-1 ${isRiderOrOps ? "" : "pb-24 lg:pb-10"}`}>
          <PageTransition>{children}</PageTransition>
        </main>

        {!isRiderOrOps && (
          <footer className="border-t border-[#231937]/10 bg-[#231937] px-4 py-8 pb-24 text-white sm:px-6 lg:pb-8">
            <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="font-poster text-xl tracking-wide text-[#FFCD40]">
                  SWIGGY CAMPUSDROP
                </span>
                <p className="mt-1 text-xs text-[#E9DDF8]/75">
                  Order individually. Deliver together. Save collectively. • BIT
                  Mesra, Deoghar Campus
                </p>
              </div>
              <p className="max-w-md text-[11px] text-[#E9DDF8]/65 sm:text-right">
                Swiggy Food for Thought 2.0 Interactive Prototype. Powered by
                local SQLite &amp; Simulated Swiggy MCP Adapter — no real payments
                or live orders are processed.
              </p>
            </div>
          </footer>
        )}

        {!isRiderOrOps && <MobileNavigation />}
        {!isRiderOrOps && <CartDrawer />}
        <JudgeDemoBar />
      </div>
    </SmoothScrollProvider>
  );
}
