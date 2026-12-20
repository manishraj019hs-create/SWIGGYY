"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Tag, Check, Sparkles } from "lucide-react";
import { ILLUSTRATIVE_OFFERS } from "@/lib/domain/campus-math";
import { useCampusStore } from "@/store/useCampusStore";

export function OfferCarousel() {
  const { appliedOfferCode, applyOffer } = useCampusStore();
  const [revealedId, setRevealedId] = useState<string | null>(null);

  return (
    <section
      id="student-offers"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16"
    >
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9DDF8] px-3 py-1 text-xs font-extrabold text-[#231937]">
            <Sparkles className="h-3.5 w-3.5 text-[#FF5937]" />
            Illustrative Student Rewards (Demo Only)
          </span>
          <h2 className="mt-2 font-poster text-[clamp(2.2rem,5vw,3.6rem)] leading-[0.95] text-[#231937]">
            STUDENT <span className="text-[#FF5937]">REWARDS REEL.</span>
          </h2>
        </div>
        <p className="max-w-sm text-[11px] font-medium text-[#20172E]/65">
          Illustrative campus promotions for hackathon demonstration — not official live Swiggy offers.
        </p>
      </div>

      {/* Horizontal Snap-Scrolling Offer Reel */}
      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
        {ILLUSTRATIVE_OFFERS.map((offer) => {
          const isApplied = appliedOfferCode === offer.code;
          const isRevealed = revealedId === offer.id || isApplied;

          return (
            <motion.article
              key={offer.id}
              whileHover={{ y: -6, rotate: -0.7 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              style={{
                backgroundColor: offer.accentBg,
                color: offer.accentText,
              }}
              className="flex min-w-[270px] max-w-[295px] shrink-0 snap-start flex-col justify-between rounded-[28px] p-5 shadow-lg sm:min-w-[300px]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-black/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                    {offer.badge}
                  </span>
                  <Tag className="h-4 w-4 opacity-80" />
                </div>

                <h3 className="mt-4 font-poster text-2xl leading-tight">
                  {offer.title}
                </h3>
                <p className="mt-1.5 text-xs opacity-90">{offer.subtitle}</p>
              </div>

              <div className="mt-5 space-y-2.5">
                <p className="text-[10px] font-semibold opacity-75">
                  {offer.eligibility}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRevealedId(offer.id)}
                    className="min-h-[40px] flex-1 rounded-full border border-current/25 bg-black/10 px-3 py-2 font-numeric text-xs font-extrabold cursor-pointer"
                  >
                    {isRevealed ? offer.code : "Reveal Code"}
                  </button>

                  <button
                    type="button"
                    onClick={() => applyOffer(isApplied ? null : offer.code)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#231937] shadow-sm transition hover:scale-105 cursor-pointer"
                  >
                    {isApplied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#FF5937]" />
                        Applied
                      </>
                    ) : (
                      "Apply"
                    )}
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
