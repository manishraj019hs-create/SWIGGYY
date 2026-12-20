"use client";

import { FoodOrbitHero } from "@/components/hero/FoodOrbitHero";
import { CampusMarquee } from "@/components/hero/CampusMarquee";
import { CollectiveSavingsMeter } from "@/components/drops/CollectiveSavingsMeter";
import { BuildYourMeal } from "@/components/feast/BuildYourMeal";
import { InteractiveMenuBook } from "@/components/menu/InteractiveMenuBook";
import { BudgetSlider } from "@/components/budget/BudgetSlider";
import { WalkSyncSimulator } from "@/components/walksync/WalkSyncSimulator";
import { OfferCarousel } from "@/components/offers/OfferCarousel";

export default function HomePage() {
  return (
    <div className="space-y-2">
      {/* 1. Signature Rotating Food Orbit Hero */}
      <FoodOrbitHero />

      {/* 2. Golden Yellow Kinetic Campus Ribbon */}
      <CampusMarquee />

      {/* 3. Live CampusDrop Participation & Collective Savings */}
      <CollectiveSavingsMeter />

      {/* 4. Build Your Hostel Feast (Tray + Thermal Receipt) */}
      <BuildYourMeal />

      {/* 5. Interactive Two-Page Menu Book */}
      <InteractiveMenuBook />

      {/* 6. Signature Budget Mode (₹50–₹500 Final Payable Filter) */}
      <BudgetSlider />

      {/* 7. WalkSync Cinematic Scroll & Delay Recalculation */}
      <WalkSyncSimulator />

      {/* 8. Illustrative Student Rewards Reel */}
      <OfferCarousel />
    </div>
  );
}
